/**
 * Unified type exports
 * Import shared types from this single entry point.
 */

export type * from "../drizzle/schema";
export * from "./_core/errors";

// Platform configurations with character limits and formatting rules
export type Platform = "twitter" | "linkedin" | "instagram" | "facebook";

export type ModelId = "haiku" | "sonnet" | "opus";

export interface PlatformConfig {
  name: string;
  charLimit: number;
  hashtags: boolean;
  mentions: boolean;
  links: boolean;
  emojis: boolean;
  lineBreaks: boolean;
  description: string;
}

export const PLATFORM_CONFIGS: Record<Platform, PlatformConfig> = {
  twitter: {
    name: "Twitter/X",
    charLimit: 280,
    hashtags: true,
    mentions: true,
    links: true,
    emojis: true,
    lineBreaks: true,
    description: "Fast-paced, conversational, use hashtags and mentions",
  },
  linkedin: {
    name: "LinkedIn",
    charLimit: 3000,
    hashtags: true,
    mentions: true,
    links: true,
    emojis: false,
    lineBreaks: true,
    description: "Professional, thoughtful, focus on insights and value",
  },
  instagram: {
    name: "Instagram",
    charLimit: 2200,
    hashtags: true,
    mentions: true,
    links: false,
    emojis: true,
    lineBreaks: true,
    description: "Visual-first, engaging, use emojis and hashtags",
  },
  facebook: {
    name: "Facebook",
    charLimit: 63206,
    hashtags: true,
    mentions: true,
    links: true,
    emojis: true,
    lineBreaks: true,
    description: "Community-focused, conversational, longer form content",
  },
};

export const MODEL_CONFIGS: Record<ModelId, { name: string; description: string }> = {
  haiku: {
    name: "Claude 3.5 Haiku",
    description: "Fast and compact, ideal for quick generations",
  },
  sonnet: {
    name: "Claude 3.5 Sonnet",
    description: "Balanced performance and quality (recommended)",
  },
  opus: {
    name: "Claude 3 Opus",
    description: "Most capable, best for complex content",
  },
};

export const MODEL_TO_API_NAME: Record<ModelId, string> = {
  haiku: "claude-3-5-haiku-20241022",
  sonnet: "claude-3-5-sonnet-20241022",
  opus: "claude-3-opus-20250219",
};

export interface GenerateRequest {
  topic: string;
  tone: string;
  audience: string;
  keywords: string[];
  platforms: Platform[];
  model: ModelId;
  videoAnalysis?: VideoAnalysisData;
}

export interface VideoAnalysisData {
  frames: string[]; // base64 encoded frames
  description: string;
  keyElements: string[];
}

export interface GeneratedPost {
  platform: Platform;
  content: string;
  characterCount: number;
  withinLimit: boolean;
  metadata?: PostMetadata;
}

export interface PostMetadata {
  sentiment?: string;
  keyTopics?: string[];
  callToAction?: string;
  hashtags?: string[];
  mentions?: string[];
}

export interface GenerateResponse {
  posts: GeneratedPost[];
  sessionId: string;
  model: ModelId;
  timestamp: number;
}

export interface VideoFrame {
  index: number;
  data: string; // base64
  timestamp: number;
}

export interface AnalyzeVideoResponse {
  description: string;
  keyElements: string[];
  suggestedTopic: string;
  suggestedKeywords: string[];
}

export interface GenerateImageRequest {
  postContent: string;
  platform: Platform;
  style?: string;
}

export interface GenerateImageResponse {
  imageUrl: string;
  platform: Platform;
}

export interface SessionData {
  id: string;
  topic: string;
  tone: string;
  audience: string;
  keywords: string[];
  model: ModelId;
  posts: GeneratedPost[];
  timestamp: number;
  videoAnalysis?: VideoAnalysisData;
}
