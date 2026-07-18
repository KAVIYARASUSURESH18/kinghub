import { useParams, Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useGetMovie, useAddToWatchlist, useRemoveFromWatchlist, useRateMovie, getGetMovieQueryKey } from "@workspace/api-client-react";
import { Star, Clock, Calendar, Globe, Plus, Check, Play, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

export default function MovieDetail() {
  const { id } = useParams();
  const movieId = parseInt(id || "0", 10);
  const { data: movie, isLoading } = useGetMovie(movieId, {
    query: { enabled: !!movieId }
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [isRateOpen, setIsRateOpen] = useState(false);

  const addMutation = useAddToWatchlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Added to watchlist" });
        queryClient.invalidateQueries({ queryKey: getGetMovieQueryKey(movieId) });
      }
    }
  });

  const removeMutation = useRemoveFromWatchlist({
    mutation: {
      onSuccess: () => {
        toast({ title: "Removed from watchlist" });
        queryClient.invalidateQueries({ queryKey: getGetMovieQueryKey(movieId) });
      }
    }
  });

  const rateMutation = useRateMovie({
    mutation: {
      onSuccess: () => {
        toast({ title: "Rating submitted", description: "Thanks for reviewing!" });
        setIsRateOpen(false);
        queryClient.invalidateQueries({ queryKey: getGetMovieQueryKey(movieId) });
      }
    }
  });

  const handleWatchlist = () => {
    if (!movie) return;
    if (movie.isInWatchlist) {
      removeMutation.mutate({ id: movie.id });
    } else {
      addMutation.mutate({ id: movie.id });
    }
  };

  const submitRating = () => {
    if (rating === 0) {
      toast({ variant: "destructive", title: "Select a rating", description: "Please select a star rating first." });
      return;
    }
    rateMutation.mutate({ id: movieId, data: { rating, review } });
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!movie) {
    return (
      <AppLayout>
        <div className="text-center py-20">Movie not found</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      {/* Backdrop */}
      <div className="absolute top-0 left-0 right-0 h-[60vh] overflow-hidden z-0 pointer-events-none opacity-30">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background z-10"></div>
        <img src={movie.posterUrl} alt="" className="w-full h-full object-cover blur-3xl scale-110" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row gap-8 md:gap-12 mb-12 mt-8">
          {/* Poster */}
          <div className="w-full md:w-1/3 max-w-[300px] mx-auto md:mx-0 shrink-0">
            <div className="aspect-[2/3] rounded-2xl overflow-hidden glass-card shadow-2xl relative group">
              <img src={movie.posterUrl} alt={movie.title} className="w-full h-full object-cover" />
              {movie.trailerUrl && (
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                  <Button variant="secondary" className="rounded-full h-16 w-16 p-0 bg-white/20 border border-white/30 text-white hover:bg-white hover:text-black hover:scale-110 transition-all">
                    <Play className="h-6 w-6 ml-1" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 flex flex-col pt-4">
            <Badge className="w-fit mb-4 bg-primary/20 text-primary border border-primary/30 text-sm px-3 py-1">
              {movie.genre}
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-display font-black text-white mb-6 tracking-tight">
              {movie.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-6 text-sm text-white/70 mb-8">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-primary text-primary" />
                <span className="text-lg font-bold text-white">{movie.rating}</span>
                <span className="text-white/40">/ 10</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" /> {movie.duration || "N/A"}
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" /> {movie.releaseYear}
              </div>
              {movie.language && (
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4" /> {movie.language}
                </div>
              )}
            </div>
            
            <div className="flex flex-wrap gap-4 mb-10">
              <Button 
                size="lg" 
                className={`${movie.isInWatchlist ? 'bg-white/10 text-white border border-white/20' : 'bg-primary text-white hover:bg-primary/90 shadow-[0_0_20px_rgba(108,99,255,0.4)]'} h-12 px-8 rounded-full`}
                onClick={handleWatchlist}
                disabled={addMutation.isPending || removeMutation.isPending}
              >
                {movie.isInWatchlist ? (
                  <><Check className="w-5 h-5 mr-2 text-green-400" /> In Watchlist</>
                ) : (
                  <><Plus className="w-5 h-5 mr-2" /> Add to Watchlist</>
                )}
              </Button>
              
              <Dialog open={isRateOpen} onOpenChange={setIsRateOpen}>
                <DialogTrigger asChild>
                  <Button size="lg" variant="outline" className="h-12 px-8 rounded-full border-white/20 hover:bg-white/5 glass-card">
                    <Star className="w-5 h-5 mr-2" /> Rate & Review
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-xl border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-display">Rate {movie.title}</DialogTitle>
                  </DialogHeader>
                  <div className="py-6 flex flex-col items-center gap-6">
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                        <button 
                          key={star}
                          type="button"
                          className="focus:outline-none transition-transform hover:scale-125"
                          onClick={() => setRating(star)}
                        >
                          <Star className={`w-6 h-6 ${rating >= star ? 'fill-primary text-primary' : 'text-white/20'}`} />
                        </button>
                      ))}
                    </div>
                    <div className="w-full space-y-2">
                      <label className="text-sm text-white/60">Review (Optional)</label>
                      <Textarea 
                        placeholder="What did you think of the movie?" 
                        className="bg-black/20 border-white/10 focus-visible:ring-primary min-h-[100px]"
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                      />
                    </div>
                    <Button 
                      className="w-full bg-primary text-white hover:bg-primary/90" 
                      onClick={submitRating}
                      disabled={rateMutation.isPending}
                    >
                      {rateMutation.isPending ? "Submitting..." : "Submit Review"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-white mb-2">Synopsis</h3>
                <p className="text-white/70 leading-relaxed max-w-3xl">
                  {movie.description || "No description available for this movie."}
                </p>
              </div>
              
              {movie.cast && (
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">Cast</h3>
                  <p className="text-white/70 leading-relaxed max-w-3xl">
                    {movie.cast}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Placeholder for trailer/reviews section if we wanted to build out further */}
        {movie.trailerUrl && (
          <div className="mt-16 mb-20">
            <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-2">
              <Play className="h-5 w-5 text-primary" /> Official Trailer
            </h2>
            <div className="aspect-video w-full max-w-4xl bg-black rounded-2xl overflow-hidden border border-white/10 glass-card flex items-center justify-center">
              {/* In a real app, this would be an iframe. For design purposes, showing placeholder */}
              <div className="text-center">
                <Play className="h-16 w-16 mx-auto text-primary/50 mb-4" />
                <p className="text-white/50">Trailer Embed placeholder<br/>{movie.trailerUrl}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
