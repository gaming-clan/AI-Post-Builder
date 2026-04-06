import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { generateImage } from "../_core/imageGeneration";
import type { GenerateImageResponse } from "../../shared/types";

const GenerateImageRequestSchema = z.object({
  postContent: z.string().min(1, "Post content is required"),
  platform: z.enum(["twitter", "linkedin", "instagram", "facebook"]),
  style: z.optional(z.string()),
});

export const imageRouter = router({
  generateImage: protectedProcedure
    .input(GenerateImageRequestSchema)
    .mutation(async ({ input }): Promise<GenerateImageResponse> => {
      const { postContent, platform, style } = input;

      // Create a prompt for image generation based on the post content
      const prompt = `Create a professional and engaging social media image for ${platform} with the following content theme: "${postContent}". ${style ? `Style: ${style}` : "Use a modern, clean design."} The image should be visually appealing and suitable for social media sharing.`;

      try {
        const result = await generateImage({
          prompt,
        });

        return {
          imageUrl: result.url || "",
          platform,
        };
      } catch (error) {
        console.error("Image generation error:", error);
        throw new Error("Failed to generate image. Please try again.");
      }
    }),
});
