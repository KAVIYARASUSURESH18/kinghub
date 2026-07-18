import { Link } from "wouter";
import { Star, Clock, Plus, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Movie, useAddToWatchlist, useRemoveFromWatchlist, getGetWatchlistQueryKey, getGetMoviesQueryKey, getGetTrendingMoviesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function MovieCard({ movie, layout = "vertical" }: { movie: Movie, layout?: "vertical" | "horizontal" }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const addMutation = useAddToWatchlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to watchlist", description: `${movie.title} was added to your watchlist.` });
        queryClient.invalidateQueries({ queryKey: getGetWatchlistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMoviesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTrendingMoviesQueryKey() });
      }
    }
  });

  const removeMutation = useRemoveFromWatchlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Removed from watchlist", description: `${movie.title} was removed from your watchlist.` });
        queryClient.invalidateQueries({ queryKey: getGetWatchlistQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetMoviesQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetTrendingMoviesQueryKey() });
      }
    }
  });

  const handleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (movie.isInWatchlist) {
      removeMutation.mutate({ id: movie.id });
    } else {
      addMutation.mutate({ id: movie.id });
    }
  };

  if (layout === "horizontal") {
    return (
      <Link href={`/movies/${movie.id}`} className="block group">
        <div className="glass-card rounded-xl overflow-hidden flex gap-4 h-32 hover:bg-white/[0.02] transition-colors">
          <img src={movie.posterUrl} alt={movie.title} className="w-24 h-full object-cover" />
          <div className="flex-1 py-3 pr-4 flex flex-col">
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-white line-clamp-1 group-hover:text-primary transition-colors">{movie.title}</h3>
              <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 shrink-0 ml-2">
                <Star className="w-3 h-3 mr-1 fill-primary" /> {movie.rating}
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground mt-1">{movie.releaseYear} • {movie.genre}</div>
            <div className="mt-auto flex items-center justify-between">
              <div className="text-xs text-white/60 flex items-center">
                <Clock className="w-3 h-3 mr-1" /> {movie.duration || "120m"}
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 rounded-full hover:bg-primary/20 hover:text-primary z-10"
                onClick={handleWatchlist}
                disabled={addMutation.isPending || removeMutation.isPending}
              >
                {movie.isInWatchlist ? <Check className="h-4 w-4 text-primary" /> : <Plus className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link href={`/movies/${movie.id}`} className="block group">
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden glass-card mb-3">
        <img src={movie.posterUrl} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"></div>
        <div className="absolute top-2 right-2 flex gap-1">
          <Badge className="bg-black/50 backdrop-blur-md text-white border-0">
            <Star className="w-3 h-3 mr-1 fill-primary text-primary" /> {movie.rating}
          </Badge>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform">
          <Button 
            className="w-full bg-primary/80 hover:bg-primary backdrop-blur-sm text-white mb-2 shadow-[0_0_15px_rgba(108,99,255,0.4)]"
            onClick={handleWatchlist}
            disabled={addMutation.isPending || removeMutation.isPending}
          >
            {movie.isInWatchlist ? (
              <><Check className="w-4 h-4 mr-2" /> In Watchlist</>
            ) : (
              <><Plus className="w-4 h-4 mr-2" /> Add to Watchlist</>
            )}
          </Button>
        </div>
      </div>
      <h3 className="font-bold text-white line-clamp-1 group-hover:text-primary transition-colors">{movie.title}</h3>
      <div className="text-sm text-muted-foreground">{movie.releaseYear} • {movie.genre}</div>
    </Link>
  );
}
