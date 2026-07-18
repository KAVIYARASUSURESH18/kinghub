import { useParams } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useGetGame, useAddToGameWishlist, useRemoveFromGameWishlist, getGetGameQueryKey } from "@workspace/api-client-react";
import { Star, Download, Monitor, Gamepad, Calendar, Plus, Check, PlayCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function GameDetail() {
  const { id } = useParams();
  const gameId = parseInt(id || "0", 10);
  const { data: game, isLoading } = useGetGame(gameId, {
    query: { enabled: !!gameId }
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const addMutation = useAddToGameWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetGameQueryKey(gameId) });
      }
    }
  });

  const removeMutation = useRemoveFromGameWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Removed from wishlist" });
        queryClient.invalidateQueries({ queryKey: getGetGameQueryKey(gameId) });
      }
    }
  });

  const handleWishlist = () => {
    if (!game) return;
    if (game.isInWishlist) {
      removeMutation.mutate({ id: game.id });
    } else {
      addMutation.mutate({ id: game.id });
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-secondary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!game) {
    return (
      <AppLayout>
        <div className="text-center py-20">Game not found</div>
      </AppLayout>
    );
  }

  const screenshots = game.screenshots ? game.screenshots.split(',') : [];

  return (
    <AppLayout>
      {/* Hero Banner */}
      <div className="relative h-[40vh] md:h-[50vh] rounded-3xl overflow-hidden glass-card mb-8 border-secondary/20 group">
        <img src={game.bannerUrl} alt={game.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 flex flex-col md:flex-row items-end justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 mb-4">
              <Badge className="bg-secondary/20 text-secondary border border-secondary/30 text-sm px-3 py-1">
                {game.category}
              </Badge>
              <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
                <Star className="w-4 h-4 fill-secondary text-secondary" />
                <span className="font-bold text-white text-sm">{game.rating}</span>
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-display font-black text-white mb-2 tracking-tight drop-shadow-lg">
              {game.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-white/80">
              {game.developer && (
                <div className="flex items-center gap-2">
                  <span className="font-medium text-white">Developer:</span> {game.developer}
                </div>
              )}
              {game.releaseYear && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> {game.releaseYear}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex gap-3 w-full md:w-auto shrink-0">
            {game.downloadUrl && (
              <Button 
                size="lg" 
                className="flex-1 md:flex-none bg-secondary text-black hover:bg-secondary/90 shadow-[0_0_20px_rgba(0,212,255,0.4)] font-bold text-lg px-8 h-14"
                onClick={() => window.open(game.downloadUrl!, '_blank')}
              >
                <Download className="w-5 h-5 mr-2" /> Play Now
              </Button>
            )}
            <Button 
              size="lg" 
              variant="outline"
              className={`flex-1 md:flex-none h-14 px-8 border-white/20 glass-card text-lg ${game.isInWishlist ? 'text-secondary' : 'text-white'}`}
              onClick={handleWishlist}
              disabled={addMutation.isPending || removeMutation.isPending}
            >
              {game.isInWishlist ? (
                <><Check className="w-5 h-5 mr-2" /> Wishlisted</>
              ) : (
                <><Plus className="w-5 h-5 mr-2" /> Wishlist</>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
          <div className="glass-card rounded-2xl p-6 border-white/5">
            <h2 className="text-2xl font-display font-bold text-white mb-4">About this game</h2>
            <p className="text-white/70 leading-relaxed whitespace-pre-wrap text-lg">
              {game.description || "No description available for this game."}
            </p>
          </div>

          {/* Screenshots Gallery */}
          {screenshots.length > 0 && (
            <div>
              <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-2">
                <PlayCircle className="w-6 h-6 text-secondary" /> Media
              </h2>
              <div className="grid grid-cols-2 gap-4">
                {screenshots.map((url, i) => (
                  <div key={i} className="aspect-video rounded-xl overflow-hidden glass-card border border-white/10 group cursor-pointer">
                    <img src={url.trim()} alt={`${game.title} screenshot ${i+1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 border-white/5 bg-secondary/5">
            <h3 className="font-display font-bold text-xl text-white mb-4">Game Info</h3>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-white/5">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Gamepad className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <div className="text-sm text-white/50">Genre</div>
                  <div className="font-medium text-white">{game.category}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 pb-4 border-b border-white/5">
                <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Monitor className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <div className="text-sm text-white/50">Platform</div>
                  <div className="font-medium text-white">Multi-platform</div>
                </div>
              </div>

              {game.developer && (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-secondary font-bold">
                    {game.developer.charAt(0)}
                  </div>
                  <div>
                    <div className="text-sm text-white/50">Developer</div>
                    <div className="font-medium text-white">{game.developer}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
