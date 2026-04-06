import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import { generateImage } from "../_core/imageGeneration";
import { createPost, createSession, getPostsBySession, updatePost } from "../posts.db";
import { PLATFORM_CONFIGS, MODEL_TO_API_NAME, type Platform, type GeneratedPost, type PostMetadata } from "../../shared/types";

const GenerateRequestSchema = z.object({
  topic: z.string().min(1, "Topic is required"),
  tone: z.string().min(1, "Tone is required"),
  audience: z.string().min(1, "Audience is required"),
  keywords: z.array(z.string()).min(1, "At least one keyword is required"),
  platforms: z.array(z.enum(["twitter", "linkedin", "instagram", "facebook"])).min(1, "Select at least one platform"),
  model: z.enum(["haiku", "sonnet", "opus"]).default("sonnet"),
  videoAnalysis: z.optional(
    z.object({
      frames: z.array(z.string()),
      description: z.string(),
      keyElements: z.array(z.string()),
    })
  ),
});

const RegenerateRequestSchema = z.object({
  sessionId: z.string(),
  platform: z.enum(["twitter", "linkedin", "instagram", "facebook"]),
  model: z.enum(["haiku", "sonnet", "opus"]).default("sonnet"),
});

async function generatePostsForPlatforms(
  topic: string,
  tone: string,
  audience: string,
  keywords: string[],
  platforms: Platform[],
  modelId: string
): Promise<GeneratedPost[]> {
  const platformsList = platforms.map((p) => {
    const config = PLATFORM_CONFIGS[p];
    return `${config.name} (${config.charLimit} chars): ${config.description}`;
  }).join("\n");

  const prompt = `You are an expert social media content creator. Generate optimized posts for the following platforms:

${platformsList}

Topic: ${topic}
Tone: ${tone}
Target Audience: ${audience}
Keywords to include: ${keywords.join(", ")}

Requirements:
1. Each post must be optimized for its platform's character limit and style
2. Include relevant hashtags and mentions where appropriate
3. Make content engaging and platform-specific
4. Ensure all keywords are naturally incorporated
5. Return ONLY valid JSON, no markdown formatting

Return a JSON object with this exact structure:
{
  "posts": [
    {
      "platform": "twitter",
      "content": "...",
      "metadata": {
        "sentiment": "positive/neutral/negative",
        "keyTopics": ["topic1", "topic2"],
        "callToAction": "optional CTA",
        "hashtags": ["#tag1", "#tag2"],
        "mentions": ["@mention1"]
      }
    }
  ]
}`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content: "You are a social media expert. Generate platform-specific posts in JSON format.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "social_media_posts",
        strict: true,
        schema: {
          type: "object",
          properties: {
            posts: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  platform: { type: "string" },
                  content: { type: "string" },
                  metadata: {
                    type: "object",
                    properties: {
                      sentiment: { type: "string" },
                      keyTopics: { type: "array", items: { type: "string" } },
                      callToAction: { type: "string" },
                      hashtags: { type: "array", items: { type: "string" } },
                      mentions: { type: "array", items: { type: "string" } },
                    },
                  },
                },
              },
            },
          },
          required: ["posts"],
        },
      },
    },
  });

  const responseText = response.choices?.[0]?.message?.content || "{}";
  const parsed = JSON.parse(typeof responseText === "string" ? responseText : JSON.stringify(responseText));

  const generatedPosts: GeneratedPost[] = (parsed.posts || []).map((post: any) => {
    const platform = post.platform as Platform;
    const config = PLATFORM_CONFIGS[platform];
    const charCount = post.content.length;

    return {
      platform,
      content: post.content,
      characterCount: charCount,
      withinLimit: charCount <= config.charLimit,
      metadata: post.metadata,
    };
  });

  return generatedPosts;
}

export const postsRouter = router({
  generate: protectedProcedure
    .input(GenerateRequestSchema)
    .mutation(async ({ ctx, input }) => {
      const { topic, tone, audience, keywords, platforms, model } = input;

      // Create session
      const session = await createSession(ctx.user.id, {
        topic,
        tone,
        audience,
        keywords: keywords.join(","),
        model,
        videoAnalysisData: input.videoAnalysis ? JSON.stringify(input.videoAnalysis) : null,
      });

      // Generate posts
      const generatedPosts = await generatePostsForPlatforms(topic, tone, audience, keywords, platforms, model);

      // Save posts to database
      for (const post of generatedPosts) {
        await createPost({
          userId: ctx.user.id,
          sessionId: session.id,
          platform: post.platform,
          content: post.content,
          topic,
          tone,
          audience,
          keywords: keywords.join(","),
          model,
          characterCount: post.characterCount,
          metadata: post.metadata ? JSON.stringify(post.metadata) : null,
        });
      }

      return {
        posts: generatedPosts,
        sessionId: session.id,
        model,
        timestamp: Date.now(),
      };
    }),

  regenerate: protectedProcedure
    .input(RegenerateRequestSchema)
    .mutation(async ({ ctx, input }) => {
      const { sessionId, platform, model } = input;

      // Get existing session and posts
      const existingPosts = await getPostsBySession(sessionId);
      if (!existingPosts.length) {
        throw new Error("Session not found");
      }

      const firstPost = existingPosts[0];
      const keywords = firstPost.keywords?.split(",") || [];
      const topic = firstPost.topic || "";
      const tone = firstPost.tone || "";
      const audience = firstPost.audience || "";

      // Generate new post for the platform
      const generatedPosts = await generatePostsForPlatforms(topic, tone, audience, keywords, [platform], model);

      if (!generatedPosts.length) {
        throw new Error("Failed to generate post");
      }

      const newPost = generatedPosts[0];

      // Update or create post
      const existingPlatformPost = existingPosts.find((p) => p.platform === platform);
      if (existingPlatformPost) {
        await updatePost(existingPlatformPost.id, {
          content: newPost.content,
          characterCount: newPost.characterCount,
          metadata: newPost.metadata ? JSON.stringify(newPost.metadata) : null,
          model,
        });
      } else {
        await createPost({
          userId: ctx.user.id,
          sessionId,
          platform,
          content: newPost.content,
          topic,
          tone,
          audience,
          keywords: keywords.join(","),
          model,
          characterCount: newPost.characterCount,
          metadata: newPost.metadata ? JSON.stringify(newPost.metadata) : null,
        });
      }

      return {
        platform,
        content: newPost.content,
        characterCount: newPost.characterCount,
        withinLimit: newPost.withinLimit,
        metadata: newPost.metadata,
      };
    }),

  getSession: protectedProcedure
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      const posts = await getPostsBySession(input.sessionId);
      if (!posts.length) {
        throw new Error("Session not found");
      }
      return posts;
    }),
});
