import { useState } from "react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import { Heart, MessageCircle, Share2, MoreHorizontal, Send } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Post, useLikePost, useUnlikePost, useCreateComment, getGetPostsQueryKey, useGetPostComments } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function PostCard({ post }: { post: Post }) {
  const [showComments, setShowComments] = useState(false);
  const [commentContent, setCommentContent] = useState("");
  const queryClient = useQueryClient();
  
  const likeMutation = useLikePost({
    mutation: {
      onSuccess: () => {
        // Optimistic update could go here
        queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey() });
      }
    }
  });

  const unlikeMutation = useUnlikePost({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey() });
      }
    }
  });

  const handleLike = () => {
    if (post.isLiked) {
      unlikeMutation.mutate({ id: post.id });
    } else {
      likeMutation.mutate({ id: post.id });
    }
  };

  const { data: comments, isLoading: isLoadingComments } = useGetPostComments(post.id, {
    query: {
      enabled: showComments
    }
  });

  const createCommentMutation = useCreateComment({
    mutation: {
      onSuccess: () => {
        setCommentContent("");
        queryClient.invalidateQueries({ queryKey: ["/api/posts", post.id, "comments"] });
        queryClient.invalidateQueries({ queryKey: getGetPostsQueryKey() });
      }
    }
  });

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;
    createCommentMutation.mutate({ id: post.id, data: { content: commentContent } });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Post by ${post.author.fullName}`,
        text: post.content,
        url: window.location.href,
      }).catch(console.error);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5 border-white/5 mb-6 hover:border-white/10 transition-colors shadow-md">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <Link href={`/profile/${post.author.username}`}>
            <Avatar className="h-10 w-10 border border-primary/20 cursor-pointer">
              <AvatarImage src={post.author.profilePhoto || undefined} />
              <AvatarFallback className="bg-primary/20 text-primary">{post.author.fullName.charAt(0)}</AvatarFallback>
            </Avatar>
          </Link>
          <div>
            <Link href={`/profile/${post.author.username}`} className="font-bold text-white hover:text-primary transition-colors cursor-pointer flex items-center gap-1">
              {post.author.fullName}
            </Link>
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <span>@{post.author.username}</span>
              <span>•</span>
              <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-white/50 hover:text-white">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Report Post</DropdownMenuItem>
            <DropdownMenuItem>Copy Link</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mb-4">
        <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{post.content}</p>
        
        {post.imageUrl && (
          <div className="mt-3 rounded-xl overflow-hidden max-h-[500px] border border-white/10">
            <img src={post.imageUrl} alt="Post attachment" className="w-full h-full object-cover" />
          </div>
        )}
        
        {post.videoUrl && (
          <div className="mt-3 rounded-xl overflow-hidden border border-white/10">
            <video src={post.videoUrl} controls className="w-full" />
          </div>
        )}
      </div>

      <div className="flex items-center gap-1 border-t border-white/5 pt-3">
        <Button 
          variant="ghost" 
          size="sm" 
          className={`flex-1 rounded-lg ${post.isLiked ? "text-rose-500 hover:text-rose-400 bg-rose-500/10" : "text-white/60 hover:text-white hover:bg-white/5"}`}
          onClick={handleLike}
          disabled={likeMutation.isPending || unlikeMutation.isPending}
        >
          <Heart className={`h-5 w-5 mr-2 ${post.isLiked ? "fill-rose-500" : ""}`} />
          {post.likesCount} <span className="hidden sm:inline ml-1">Likes</span>
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 rounded-lg text-white/60 hover:text-white hover:bg-white/5"
          onClick={() => setShowComments(!showComments)}
        >
          <MessageCircle className="h-5 w-5 mr-2" />
          {post.commentsCount} <span className="hidden sm:inline ml-1">Comments</span>
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="flex-1 rounded-lg text-white/60 hover:text-white hover:bg-white/5"
          onClick={handleShare}
        >
          <Share2 className="h-5 w-5 mr-2" />
          <span className="hidden sm:inline">Share</span>
        </Button>
      </div>

      {showComments && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <form onSubmit={handleCommentSubmit} className="flex gap-2 mb-6">
            <Avatar className="h-8 w-8 border border-white/10 hidden sm:block">
              <AvatarFallback className="bg-primary/20 text-primary">ME</AvatarFallback>
            </Avatar>
            <div className="flex-1 relative">
              <Input 
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="Write a comment..." 
                className="bg-black/20 border-white/10 text-white rounded-full pr-10 focus-visible:ring-primary/50"
              />
              <Button 
                type="submit" 
                size="icon" 
                variant="ghost" 
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-primary hover:text-primary hover:bg-transparent"
                disabled={!commentContent.trim() || createCommentMutation.isPending}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </form>

          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
            {isLoadingComments ? (
              <div className="text-center py-4 text-white/50 text-sm">Loading comments...</div>
            ) : comments?.length === 0 ? (
              <div className="text-center py-4 text-white/50 text-sm">No comments yet. Be the first!</div>
            ) : (
              comments?.map(comment => (
                <div key={comment.id} className="flex gap-3">
                  <Avatar className="h-8 w-8 shrink-0 border border-white/10 mt-1">
                    <AvatarImage src={comment.author.profilePhoto || undefined} />
                    <AvatarFallback className="bg-primary/20 text-xs">{comment.author.fullName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="bg-white/5 rounded-2xl rounded-tl-none p-3 px-4">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-semibold text-sm text-white">{comment.author.fullName}</span>
                        <span className="text-[10px] text-white/40">{formatDistanceToNow(new Date(comment.createdAt))}</span>
                      </div>
                      <p className="text-sm text-white/80">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
