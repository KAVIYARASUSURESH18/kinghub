import { useState, useRef, useCallback } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { PostCard } from "@/components/shared/post-card";
import { useGetPosts, useCreatePost, getGetPostsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/context/auth-context";
import { Image, Video, Link2, Send, Users } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Feed() {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);
  const [showVideoInput, setShowVideoInput] = useState(false);
  
  const queryClient = useQueryClient();
  const { data: posts, isLoading } = useGetPosts();
  
  const createMutation = useCreatePost({
    mutation: {
      onSuccess: () => {
        setContent("");
        setImageUrl("");
        setVideoUrl("");
        setShowImageInput(false);
        setShowVideoInput(false);
        queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey() });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imageUrl && !videoUrl) return;
    
    createMutation.mutate({
      data: {
        content,
        ...(imageUrl ? { imageUrl } : {}),
        ...(videoUrl ? { videoUrl } : {}),
      }
    });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto w-full pb-20">
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold text-white mb-2">Community</h1>
          <p className="text-muted-foreground">Share what you're watching, playing, or learning.</p>
        </div>

        {/* Create Post Box */}
        <div className="glass-card rounded-2xl p-4 sm:p-6 mb-8 border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] -mr-10 -mt-10"></div>
          
          <form onSubmit={handleSubmit} className="relative z-10">
            <div className="flex gap-4 mb-4">
              <Avatar className="h-10 w-10 sm:h-12 sm:w-12 border border-primary/20 shrink-0">
                <AvatarImage src={user?.profilePhoto || undefined} />
                <AvatarFallback className="bg-primary/20 text-primary">{user?.fullName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <Textarea 
                  placeholder="What's on your mind, king?"
                  className="bg-transparent border-0 focus-visible:ring-0 px-0 resize-none text-lg text-white placeholder:text-white/40 min-h-[80px]"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            </div>

            {showImageInput && (
              <div className="mb-4 pl-14 sm:pl-16">
                <input 
                  type="url" 
                  placeholder="Paste image URL here..."
                  className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                {imageUrl && (
                  <div className="mt-2 rounded-lg overflow-hidden border border-white/10 max-h-[300px]">
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                )}
              </div>
            )}

            {showVideoInput && (
              <div className="mb-4 pl-14 sm:pl-16">
                <input 
                  type="url" 
                  placeholder="Paste video URL here (mp4, webm)..."
                  className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-primary/50"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
              </div>
            )}

            <div className="flex items-center justify-between border-t border-white/10 pt-4 pl-14 sm:pl-16">
              <div className="flex items-center gap-1 sm:gap-2">
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  className={`rounded-full ${showImageInput ? 'bg-primary/20 text-primary' : 'text-white/60 hover:text-white'}`}
                  onClick={() => { setShowImageInput(!showImageInput); setShowVideoInput(false); }}
                >
                  <Image className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Image</span>
                </Button>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="sm" 
                  className={`rounded-full ${showVideoInput ? 'bg-primary/20 text-primary' : 'text-white/60 hover:text-white'}`}
                  onClick={() => { setShowVideoInput(!showVideoInput); setShowImageInput(false); }}
                >
                  <Video className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Video</span>
                </Button>
                <Button type="button" variant="ghost" size="sm" className="rounded-full text-white/60 hover:text-white hidden sm:flex">
                  <Link2 className="h-4 w-4 mr-2" />
                  Link
                </Button>
              </div>
              <Button 
                type="submit" 
                className="bg-primary text-white hover:bg-primary/90 rounded-full px-6 shadow-[0_0_15px_rgba(108,99,255,0.4)]"
                disabled={(!content.trim() && !imageUrl && !videoUrl) || createMutation.isPending}
              >
                {createMutation.isPending ? "Posting..." : <><Send className="w-4 h-4 mr-2" /> Post</>}
              </Button>
            </div>
          </form>
        </div>

        {/* Feed */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : posts?.length === 0 ? (
          <div className="text-center py-20">
            <div className="h-16 w-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
              <Users className="h-8 w-8 text-white/40" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No posts yet</h3>
            <p className="text-muted-foreground">Be the first to share something with the community!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {posts?.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
