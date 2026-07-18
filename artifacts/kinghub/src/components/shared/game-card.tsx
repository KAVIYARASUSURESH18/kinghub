import { Link } from "wouter";
import { Star, Download, Plus, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Game, useAddToGameWishlist, useRemoveFromGameWishlist, getGetGameWishlistQueryKey, getGetGamesQueryKey, getGetTrendingGamesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function GameCard({ game }: { game: Game }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const addMutation = useAddToGameWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to wishlist", description: `${game.title} was added to your wishlist.` });
        queryClient.invalidateQueries({ queryKey: getGetGameWishlistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetGamesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTrendingGamesQueryKey() });
      }
    }
  });

  const removeMutation = useRemoveFromGameWishlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Removed from wishlist", description: `${game.title} was removed from your wishlist.` });
        queryClient.invalidateQueries({ queryKey: getGetGameWishlistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetGamesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTrendingGamesQueryKey() });
      }
    }
  });

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (game.isInWishlist) {
      removeMutation.mutate({ id: game.id });
    } else {
      addMutation.mutate({ id: game.id });
    }
  };

  return (
    <Link href={`/games/${game.id}`} className="block group">
      <div className="glass-card rounded-xl overflow-hidden h-full flex flex-col border-white/5 hover:border-secondary/30 transition-all hover:shadow-[0_0_20px_rgba(0,212,255,0.15)]">
        <div className="relative aspect-video overflow-hidden">
          <img src={game.bannerUrl} alt={game.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
          <div className="absolute top-3 right-3">
            <Badge className="bg-black/60 backdrop-blur-md text-white border-0 border-b border-secondary">
              <Star className="w-3 h-3 mr-1 fill-secondary text-secondary" /> {game.rating}
            </Badge>
          </div>
          <div className="absolute bottom-3 left-3">
            <Badge variant="outline" className="bg-secondary/20 text-secondary border-secondary/30 backdrop-blur-md">
              {game.category}
            </Badge>
          </div>
        </div>
        <div className="p-4 flex flex-col flex-1">
          <h3 className="font-bold text-lg text-white mb-1 group-hover:text-secondary transition-colors line-clamp-1">{game.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
            {game.description || "No description available."}
          </p>
          <div className="flex items-center gap-2 mt-auto">
            <Button 
              variant="secondary" 
              className="flex-1 bg-secondary/10 hover:bg-secondary/20 text-secondary border border-secondary/20"
              onClick={(e) => { e.preventDefault(); if(game.downloadUrl) window.open(game.downloadUrl, '_blank'); }}
            >
              <Download className="w-4 h-4 mr-2" /> Play
            </Button>
            <Button 
              variant="outline" 
              size="icon"
              className="border-white/10 hover:bg-white/5"
              onClick={handleWishlist}
              disabled={addMutation.isPending || removeMutation.isPending}
            >
              {game.isInWishlist ? <Check className="h-4 w-4 text-secondary" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
