import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Trash2, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import type { SessionData } from "@shared/types";

interface HistoryPanelProps {
  onClose: () => void;
}

export default function HistoryPanel({ onClose }: HistoryPanelProps) {
  const [sessions, setSessions] = useState<SessionData[]>([]);

  useEffect(() => {
    // Load sessions from localStorage
    const stored = localStorage.getItem("postSessions");
    if (stored) {
      try {
        setSessions(JSON.parse(stored));
      } catch (error) {
        console.error("Failed to parse sessions:", error);
      }
    }
  }, []);

  const handleDelete = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    const updated = sessions.filter((s) => s.id !== sessionId);
    localStorage.setItem("postSessions", JSON.stringify(updated));
    toast.success("Session deleted");
  };

  const handleRestore = (session: SessionData) => {
    // This would typically dispatch an event or call a callback
    // For now, we'll just show a toast
    toast.info(`Restored: ${session.topic}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        <CardHeader className="sticky top-0 bg-white border-b">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Session History</CardTitle>
              <CardDescription>Your last {sessions.length} generations</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              Close
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-4">
          {sessions.length === 0 ? (
            <p className="text-center text-slate-500 py-8">No sessions yet. Generate your first posts!</p>
          ) : (
            sessions.map((session) => (
              <Card key={session.id} className="border-slate-200">
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900">{session.topic}</h4>
                      <p className="text-sm text-slate-600">
                        {session.posts.length} posts • {new Date(session.timestamp).toLocaleDateString()}
                      </p>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {session.posts.map((post) => (
                          <span key={post.platform} className="text-xs bg-slate-100 px-2 py-1 rounded">
                            {post.platform}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleRestore(session)}>
                        Restore
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(session.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
