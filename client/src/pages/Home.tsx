import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import PostBuilder from "./PostBuilder";

export default function Home() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="max-w-md text-center">
          <h1 className="text-4xl font-bold text-white mb-4">AI Post Builder</h1>
          <p className="text-slate-300 mb-8">Generate optimized social media posts for multiple platforms using AI</p>
          <Button size="lg" onClick={() => (window.location.href = getLoginUrl())}>
            Sign in to get started
          </Button>
        </div>
      </div>
    );
  }

  return <PostBuilder />;
}
