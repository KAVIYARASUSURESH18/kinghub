import { useParams } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useGetUserProfile, useFollowUser, useUnfollowUser, getGetUserProfileQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/context/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { UserPlus, UserMinus, Edit, Calendar, Link as LinkIcon, MapPin } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { Link } from "wouter";

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  
  const isOwnProfile = currentUser?.username === username;
  
  const { data: profile, isLoading } = useGetUserProfile(username || "", {
    query: { enabled: !!username }
  });

  const queryClient = useQueryClient();
  const { toast } = useToast();

  const followMutation = useFollowUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey(username || "") });
      }
    }
  });

  const unfollowMutation = useUnfollowUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetUserProfileQueryKey(username || "") });
      }
    }
  });

  const handleFollowToggle = () => {
    if (!profile) return;
    if (profile.isFollowing) {
      unfollowMutation.mutate({ username: profile.user.username });
    } else {
      followMutation.mutate({ username: profile.user.username });
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!profile) {
    return (
      <AppLayout>
        <div className="text-center py-20">User not found</div>
      </AppLayout>
    );
  }

  const user = profile.user;

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto pb-20">
        {/* Cover Photo */}
        <div className="h-48 md:h-64 rounded-t-3xl bg-gradient-to-r from-primary/40 via-secondary/20 to-purple-600/30 relative">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>
        
        {/* Profile Info */}
        <div className="glass-card rounded-b-3xl -mt-10 px-6 sm:px-10 pb-10 border-t-0 z-10 relative">
          <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 mb-6">
            <Avatar className="h-32 w-32 border-4 border-background -mt-16 bg-background">
              <AvatarImage src={user.profilePhoto || undefined} className="object-cover" />
              <AvatarFallback className="bg-primary/20 text-primary text-4xl font-display">{user.fullName.charAt(0)}</AvatarFallback>
            </Avatar>
            
            <div className="flex gap-3 mt-4 sm:mt-0">
              {isOwnProfile ? (
                <Button variant="outline" className="border-white/20 glass-card" asChild>
                  <Link href="/settings">
                    <Edit className="h-4 w-4 mr-2" /> Edit Profile
                  </Link>
                </Button>
              ) : (
                <Button 
                  className={profile.isFollowing ? "bg-white/10 text-white hover:bg-white/20 border-0" : "bg-primary text-white hover:bg-primary/90"}
                  onClick={handleFollowToggle}
                  disabled={followMutation.isPending || unfollowMutation.isPending}
                >
                  {profile.isFollowing ? (
                    <><UserMinus className="h-4 w-4 mr-2" /> Unfollow</>
                  ) : (
                    <><UserPlus className="h-4 w-4 mr-2" /> Follow</>
                  )}
                </Button>
              )}
            </div>
          </div>
          
          <div className="mb-6">
            <h1 className="text-3xl font-display font-bold text-white mb-1">{user.fullName}</h1>
            <p className="text-muted-foreground text-lg mb-4">@{user.username}</p>
            
            {user.bio && (
              <p className="text-white/80 max-w-2xl leading-relaxed mb-4">{user.bio}</p>
            )}
            
            <div className="flex flex-wrap gap-4 text-sm text-white/50">
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                Joined {format(new Date(user.createdAt), "MMMM yyyy")}
              </div>
            </div>
          </div>
          
          <div className="flex gap-6 pt-6 border-t border-white/5">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{profile.postsCount}</div>
              <div className="text-sm text-white/50">Posts</div>
            </div>
            <div className="text-center cursor-pointer hover:opacity-80">
              <div className="text-2xl font-bold text-white">{profile.followersCount}</div>
              <div className="text-sm text-white/50">Followers</div>
            </div>
            <div className="text-center cursor-pointer hover:opacity-80">
              <div className="text-2xl font-bold text-white">{profile.followingCount}</div>
              <div className="text-sm text-white/50">Following</div>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="mt-8">
          <Tabs defaultValue="posts" className="w-full">
            <TabsList className="bg-transparent border-b border-white/10 w-full justify-start rounded-none h-auto p-0 mb-6">
              <TabsTrigger 
                value="posts"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-white px-6 py-3 text-white/50 hover:text-white"
              >
                Posts
              </TabsTrigger>
              <TabsTrigger 
                value="media"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-white px-6 py-3 text-white/50 hover:text-white"
              >
                Media
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="posts">
              <div className="text-center py-20 glass-card rounded-2xl border-dashed border-white/20">
                <h3 className="text-xl font-bold text-white mb-2">No posts yet</h3>
                <p className="text-muted-foreground">{isOwnProfile ? "You haven't" : `${user.fullName} hasn't`} posted anything yet.</p>
                {isOwnProfile && (
                  <Button className="mt-4 bg-primary text-white" asChild>
                    <Link href="/feed">Create a Post</Link>
                  </Button>
                )}
              </div>
            </TabsContent>
            
            <TabsContent value="media">
              <div className="text-center py-20">
                <p className="text-white/50">No media to display</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </AppLayout>
  );
}
