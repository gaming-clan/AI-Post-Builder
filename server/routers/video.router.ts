import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { invokeLLM } from "../_core/llm";
import type { AnalyzeVideoResponse } from "../../shared/types";

const AnalyzeVideoRequestSchema = z.object({
  frames: z.array(z.string()).min(1, "At least one frame is required"),
  description: z.optional(z.string()),
});

export const videoRouter = router({
  analyzeVideo: protectedProcedure
    .input(AnalyzeVideoRequestSchema)
    .mutation(async ({ input }): Promise<AnalyzeVideoResponse> => {
      const { frames, description } = input;

      // Build message content with images
      const imageContents = frames.map((frameData) => ({
        type: "image_url" as const,
        image_url: {
          url: `data:image/jpeg;base64,${frameData}`,
          detail: "low" as const,
        },
      }));

      const textContent = {
        type: "text" as const,
        text: `Analyze these video frames${description ? ` from: ${description}` : ""}. 

Provide:
1. A brief description of what's happening in the video
2. Key visual elements and themes
3. A suggested topic for a social media post
4. 3-5 suggested keywords for the post

Return as JSON:
{
  "description": "...",
  "keyElements": ["element1", "element2"],
  "suggestedTopic": "...",
  "suggestedKeywords": ["keyword1", "keyword2"]
}`,
      };

      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are a video content analyst. Analyze video frames and suggest social media content topics.",
          },
          {
            role: "user",
            content: [textContent, ...imageContents],
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "video_analysis",
            strict: true,
            schema: {
              type: "object",
              properties: {
                description: { type: "string" },
                keyElements: { type: "array", items: { type: "string" } },
                suggestedTopic: { type: "string" },
                suggestedKeywords: { type: "array", items: { type: "string" } },
              },
              required: ["description", "keyElements", "suggestedTopic", "suggestedKeywords"],
            },
          },
        },
      });

      const responseText = response.choices?.[0]?.message?.content || "{}";
      const parsed = JSON.parse(typeof responseText === "string" ? responseText : JSON.stringify(responseText));

      return {
        description: parsed.description || "",
        keyElements: parsed.keyElements || [],
        suggestedTopic: parsed.suggestedTopic || "",
        suggestedKeywords: parsed.suggestedKeywords || [],
      };
    }),
});
