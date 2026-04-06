import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Upload, Download } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { PLATFORM_CONFIGS, MODEL_CONFIGS, type Platform, type ModelId, type SessionData } from "@shared/types";
import PostCard from "@/components/PostCard";
import HistoryPanel from "@/components/HistoryPanel";
import { toast } from "sonner";

export default function PostBuilder() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [audience, setAudience] = useState("");
  const [keywords, setKeywords] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(["twitter", "linkedin"]);
  const [model, setModel] = useState<ModelId>("sonnet");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPosts, setGeneratedPosts] = useState<any[]>([]);
  const [currentSession, setCurrentSession] = useState<SessionData | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const generateMutation = trpc.posts.generate.useMutation();
  const videoMutation = trpc.video.analyzeVideo.useMutation();

  const extractVideoFrames = async (file: File): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.src = URL.createObjectURL(file);
      video.onloadedmetadata = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Failed to get canvas context"));
          return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        const frameCount = 6;
        const frames: string[] = [];
        const duration = video.duration;

        let framesExtracted = 0;
        for (let i = 0; i < frameCount; i++) {
          video.currentTime = (i / frameCount) * duration;
        }

        video.onseeked = () => {
          if (ctx) {
            ctx.drawImage(video, 0, 0);
            const frameData = canvas.toDataURL("image/jpeg").split(",")[1];
            frames.push(frameData);
            framesExtracted++;

            if (framesExtracted === frameCount) {
              resolve(frames);
            }
          }
        };
      };
      video.onerror = () => reject(new Error("Failed to load video"));
    });
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVideoFile(file);
    setIsGenerating(true);

    try {
      const frames = await extractVideoFrames(file);
      const analysis = await videoMutation.mutateAsync({
        frames,
        description: `Video file: ${file.name}`,
      });

      setTopic(analysis.suggestedTopic);
      setKeywords(analysis.suggestedKeywords.join(", "));
      toast.success("Video analyzed! Topic and keywords auto-filled.");
    } catch (error) {
      toast.error("Failed to analyze video");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim() || !audience.trim() || !keywords.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsGenerating(true);
    try {
      const result = await generateMutation.mutateAsync({
        topic,
        tone,
        audience,
        keywords: keywords.split(",").map((k) => k.trim()),
        platforms: selectedPlatforms,
        model,
      });

      setGeneratedPosts(result.posts);
      setCurrentSession({
        id: result.sessionId,
        topic,
        tone,
        audience,
        keywords: keywords.split(",").map((k) => k.trim()),
        model,
        posts: result.posts,
        timestamp: result.timestamp,
      });

      toast.success("Posts generated successfully!");
    } catch (error) {
      toast.error("Failed to generate posts");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExport = () => {
    if (!generatedPosts.length) {
      toast.error("No posts to export");
      return;
    }

    let content = `AI Post Builder Export\nGenerated: ${new Date().toLocaleString()}\n\n`;

    generatedPosts.forEach((post) => {
      const platform = PLATFORM_CONFIGS[post.platform as Platform];
      content += `=== ${platform.name} ===\n`;
      content += `Characters: ${post.characterCount}/${platform.charLimit}\n`;
      content += `${post.content}\n\n`;
    });

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `posts-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast.success("Posts exported!");
  };

  const togglePlatform = (platform: Platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">AI Post Builder</h1>
          <p className="text-slate-600">Generate optimized social media posts for multiple platforms</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Post Details</CardTitle>
                <CardDescription>Provide information about your post</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="topic">Topic *</Label>
                  <Input
                    id="topic"
                    placeholder="What do you want to post about?"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    disabled={isGenerating}
                  />
                </div>

                <div>
                  <Label htmlFor="audience">Target Audience *</Label>
                  <Input
                    id="audience"
                    placeholder="e.g., Tech professionals, entrepreneurs, students"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    disabled={isGenerating}
                  />
                </div>

                <div>
                  <Label htmlFor="keywords">Keywords (comma-separated) *</Label>
                  <Input
                    id="keywords"
                    placeholder="e.g., AI, technology, innovation"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    disabled={isGenerating}
                  />
                </div>

                <div>
                  <Label htmlFor="tone">Tone</Label>
                  <Select value={tone} onValueChange={setTone} disabled={isGenerating}>
                    <SelectTrigger id="tone">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="humorous">Humorous</SelectItem>
                      <SelectItem value="inspirational">Inspirational</SelectItem>
                      <SelectItem value="educational">Educational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="model">AI Model</Label>
                  <Select value={model} onValueChange={(v) => setModel(v as ModelId)} disabled={isGenerating}>
                    <SelectTrigger id="model">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(MODEL_CONFIGS).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-slate-500 mt-1">{MODEL_CONFIGS[model].description}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platforms</CardTitle>
                <CardDescription>Select where you want to post</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {(Object.entries(PLATFORM_CONFIGS) as [Platform, any][]).map(([platform, config]) => (
                    <div key={platform} className="flex items-center space-x-2">
                      <Checkbox
                        id={platform}
                        checked={selectedPlatforms.includes(platform)}
                        onCheckedChange={() => togglePlatform(platform)}
                        disabled={isGenerating}
                      />
                      <label htmlFor={platform} className="text-sm font-medium cursor-pointer">
                        {config.name}
                      </label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Video Analysis (Optional)</CardTitle>
                <CardDescription>Upload a video to auto-fill topic and keywords</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    disabled={isGenerating}
                    className="hidden"
                  />
                  <Button
                    onClick={() => videoInputRef.current?.click()}
                    variant="outline"
                    disabled={isGenerating}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Video
                  </Button>
                  {videoFile && <span className="text-sm text-slate-600">{videoFile.name}</span>}
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !selectedPlatforms.length}
                className="flex-1"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Posts"
                )}
              </Button>
              <Button onClick={() => setShowHistory(!showHistory)} variant="outline" size="lg">
                History
              </Button>
              <Button onClick={handleExport} disabled={!generatedPosts.length} variant="outline" size="lg">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>

          {/* Generated Posts Section */}
          <div className="lg:col-span-1">
            {generatedPosts.length > 0 && (
              <Card className="sticky top-6">
                <CardHeader>
                  <CardTitle>Generated Posts</CardTitle>
                  <CardDescription>{generatedPosts.length} posts created</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 max-h-[600px] overflow-y-auto">
                  {generatedPosts.map((post, idx) => (
                    <PostCard key={idx} post={post} sessionId={currentSession?.id || ""} />
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* History Panel */}
        {showHistory && <HistoryPanel onClose={() => setShowHistory(false)} />}
      </div>
    </div>
  );
}
