import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Copy, Edit2, RotateCcw, Loader2 } from "lucide-react";
import { PLATFORM_CONFIGS, type Platform, type GeneratedPost } from "@shared/types";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface PostCardProps {
  post: GeneratedPost;
  sessionId: string;
}

export default function PostCard({ post, sessionId }: PostCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(post.content);
  const [isRegenerating, setIsRegenerating] = useState(false);

  const regenerateMutation = trpc.posts.regenerate.useMutation();
  const config = PLATFORM_CONFIGS[post.platform as Platform];

  const charCount = editedContent.length;
  const isWithinLimit = charCount <= config.charLimit;
  const percentUsed = Math.round((charCount / config.charLimit) * 100);

  const handleCopy = () => {
    navigator.clipboard.writeText(editedContent);
    toast.success("Copied to clipboard!");
  };

  const handleSave = () => {
    setIsEditing(false);
    toast.success("Post updated!");
  };

  const handleRegenerate = async () => {
    setIsRegenerating(true);
    try {
      const result = await regenerateMutation.mutateAsync({
        sessionId,
        platform: post.platform as Platform,
        model: "sonnet",
      });

      setEditedContent(result.content);
      toast.success("Post regenerated!");
    } catch (error) {
      toast.error("Failed to regenerate post");
    } finally {
      setIsRegenerating(false);
    }
  };

  return (
    <Card className="border-l-4" style={{ borderLeftColor: `hsl(${Math.random() * 360}, 70%, 60%)` }}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{config.name}</CardTitle>
          <span className={`text-xs font-semibold px-2 py-1 rounded ${isWithinLimit ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
            {charCount}/{config.charLimit}
          </span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
          <div
            className={`h-2 rounded-full transition-all ${isWithinLimit ? "bg-green-500" : "bg-red-500"}`}
            style={{ width: `${Math.min(percentUsed, 100)}%` }}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {isEditing ? (
          <Textarea
            value={editedContent}
            onChange={(e) => setEditedContent(e.target.value)}
            className="min-h-[120px] resize-none"
            placeholder="Edit your post..."
          />
        ) : (
          <p className="text-sm text-slate-700 whitespace-pre-wrap break-words">{editedContent}</p>
        )}

        <div className="flex gap-2 flex-wrap">
          {isEditing ? (
            <>
              <Button size="sm" onClick={handleSave} className="flex-1">
                Save
              </Button>
              <Button size="sm" variant="outline" onClick={() => setIsEditing(false)} className="flex-1">
                Cancel
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={() => setIsEditing(true)} className="flex-1">
                <Edit2 className="w-3 h-3 mr-1" />
                Edit
              </Button>
              <Button size="sm" variant="outline" onClick={handleCopy} className="flex-1">
                <Copy className="w-3 h-3 mr-1" />
                Copy
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleRegenerate}
                disabled={isRegenerating}
                className="flex-1"
              >
                {isRegenerating ? (
                  <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                ) : (
                  <RotateCcw className="w-3 h-3 mr-1" />
                )}
                Regen
              </Button>
            </>
          )}
        </div>

        {post.metadata && (
          <div className="text-xs text-slate-500 space-y-1 border-t pt-2">
            {post.metadata.sentiment && <p>Sentiment: {post.metadata.sentiment}</p>}
            {post.metadata.callToAction && <p>CTA: {post.metadata.callToAction}</p>}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
