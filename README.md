# AI Post Builder

An AI-powered social media post generator that creates optimized content for Twitter/X, LinkedIn, Instagram, and Facebook using Anthropic Claude API.

## Features

- **Multi-Platform Generation**: Create platform-specific posts with automatic character limit enforcement
- **Multi-Model Support**: Choose between Claude Haiku, Sonnet, or Opus for different quality/speed tradeoffs
- **Video Analysis**: Upload videos to auto-fill topics and keywords using Claude vision
- **Inline Editing**: Edit generated posts with live character counters
- **Regenerate**: Redo individual platform posts without regenerating all
- **Session History**: Auto-save and restore your last 10 generations
- **Image Generation**: Create accompanying images for your posts
- **Export**: Download all posts as formatted text files
- **Structured Metadata**: Extract sentiment, CTAs, hashtags, and mentions using JSON schemas

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, shadcn/ui
- **Backend**: Express 4, tRPC 11, Drizzle ORM
- **Database**: MySQL/TiDB
- **AI**: Anthropic Claude API (multi-model support)
- **Testing**: Vitest

## Quick Start

### Prerequisites

- Node.js 22+
- pnpm
- Anthropic API key

### Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.local.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local

# Run migrations
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# Start development server
pnpm dev
```

The app will be available at `http://localhost:3000`

## Usage

1. Sign in with your account
2. Enter your post topic, target audience, and keywords
3. Select which platforms to post to
4. Choose your preferred AI model
5. Optionally upload a video for auto-fill
6. Click "Generate Posts"
7. Edit posts inline, regenerate individual platforms, or export as text

## Platform Specifications

| Platform | Char Limit | Features |
|----------|-----------|----------|
| Twitter/X | 280 | Hashtags, mentions, links, emojis |
| LinkedIn | 3,000 | Hashtags, mentions, links, professional tone |
| Instagram | 2,200 | Hashtags, mentions, emojis, visual focus |
| Facebook | 63,206 | All features, community-focused |

## API Reference

### Generate Posts
```
POST /api/trpc/posts.generate
```

### Analyze Video
```
POST /api/trpc/video.analyzeVideo
```

### Generate Image
```
POST /api/trpc/image.generateImage
```

### Regenerate Single Post
```
POST /api/trpc/posts.regenerate
```

## Development

```bash
# Run tests
pnpm test

# Type check
pnpm check

# Format code
pnpm format
```

## License

MPL 2.0 - See LICENSE file for details

## Contributing

This is an open-source project. Feel free to fork, modify, and use as needed.
