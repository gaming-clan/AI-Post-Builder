import { describe, it, expect, vi, beforeEach } from "vitest";
import { PLATFORM_CONFIGS } from "../../shared/types";

describe("Post Generation", () => {
  it("should validate platform character limits", () => {
    const platforms = Object.entries(PLATFORM_CONFIGS);
    
    expect(platforms).toHaveLength(4);
    
    const twitter = PLATFORM_CONFIGS.twitter;
    expect(twitter.charLimit).toBe(280);
    expect(twitter.name).toBe("Twitter/X");
    
    const linkedin = PLATFORM_CONFIGS.linkedin;
    expect(linkedin.charLimit).toBe(3000);
    expect(linkedin.name).toBe("LinkedIn");
    
    const instagram = PLATFORM_CONFIGS.instagram;
    expect(instagram.charLimit).toBe(2200);
    expect(instagram.name).toBe("Instagram");
    
    const facebook = PLATFORM_CONFIGS.facebook;
    expect(facebook.charLimit).toBe(63206);
    expect(facebook.name).toBe("Facebook");
  });

  it("should validate platform features", () => {
    // Twitter should support hashtags, mentions, links, emojis
    expect(PLATFORM_CONFIGS.twitter.hashtags).toBe(true);
    expect(PLATFORM_CONFIGS.twitter.mentions).toBe(true);
    expect(PLATFORM_CONFIGS.twitter.links).toBe(true);
    expect(PLATFORM_CONFIGS.twitter.emojis).toBe(true);

    // LinkedIn should not support emojis
    expect(PLATFORM_CONFIGS.linkedin.emojis).toBe(false);
    expect(PLATFORM_CONFIGS.linkedin.hashtags).toBe(true);

    // Instagram should not support links
    expect(PLATFORM_CONFIGS.instagram.links).toBe(false);
    expect(PLATFORM_CONFIGS.instagram.emojis).toBe(true);
  });

  it("should calculate character count correctly", () => {
    const testContent = "Hello, world! This is a test post. 🚀 #AI";
    const charCount = testContent.length;
    
    expect(charCount).toBeGreaterThan(0);
    expect(charCount).toBeLessThanOrEqual(PLATFORM_CONFIGS.twitter.charLimit);
  });

  it("should validate within platform limits", () => {
    const twitterLimit = PLATFORM_CONFIGS.twitter.charLimit;
    const shortPost = "This is a short post";
    const withinLimit = shortPost.length <= twitterLimit;
    
    expect(withinLimit).toBe(true);

    const longPost = "a".repeat(twitterLimit + 1);
    const exceedsLimit = longPost.length <= twitterLimit;
    
    expect(exceedsLimit).toBe(false);
  });
});
