import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import AppLayout from "@/components/layout/app-layout";
import AnimeCard from "@/components/shared/anime-card";
import {
  Heart, Play, Star, Tv2, Film, Globe, Calendar,
  Building2, ArrowLeft, Loader2, CheckCircle
} from "lucide-react";

function apiFetch(path: string, options?: RequestInit) {
  const token = localStorage.getItem("kinghub_token");
  return fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  }).then((r) => r.json());
}

function statusLabel(status: string) {
  const map: Record<string, { label: string; cls: string }> = {
    ongoing: { label: "Ongoing", cls: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30" },
    completed: { label: "Completed", cls: "bg-green-500/20 text-green-400 border-green-500/30" },
    upcoming: { label: "Upcoming", cls: "bg-orange-500/20 text-orange-400 border-orange-500/30" },
  };
  return map[status] ?? { label: status, cls: "bg-gray-500/20 text-gray-400 border-gray-500/30" };
}

export default function AnimeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const [userRating, setUserRating] = useState<number | null>(null);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  const { data: anime, isLoading, isError } = useQuery({
    queryKey: ["anime", id],
    queryFn: () => apiFetch(`/anime/${id}`),
    enabled: !!id,
  });

  const { data: related } = useQuery({
    queryKey: ["anime-related", anime?.genre],
    queryFn: () => apiFetch(`/anime?genre=${anime?.genre}`),
    enabled: !!anime?.genre,
  });

  const watchlistMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/anime/${id}/watchlist`, { method: anime?.isInWatchlist ? "DELETE" : "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anime", id] });
      queryClient.invalidateQueries({ queryKey: ["anime-trending"] });
      queryClient.invalidateQueries({ queryKey: ["anime-watchlist"] });
    },
  });

  async function submitRating(rating: number) {
    setUserRating(rating);
    await apiFetch(`/anime/${id}/rate`, {
      method: "POST",
      body: JSON.stringify({ rating }),
    });
    setRatingSubmitted(true);
    setTimeout(() => setRatingSubmitted(false), 2000);
  }

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-10 h-10 text-violet-400 animate-spin" />
        </div>
      </AppLayout>
    );
  }

  if (isError || !anime) {
    return (
      <AppLayout>
        <div className="text-center py-24">
          <p className="text-muted-foreground">Anime not found.</p>
          <button onClick={() => navigate("/anime")} className="mt-4 text-violet-400 hover:text-violet-300">
            Back to Anime
          </button>
        </div>
      </AppLayout>
    );
  }

  const { label: statusText, cls: statusCls } = statusLabel(anime.status);
  const relatedAnime = related?.filter((a: any) => a.id !== anime.id).slice(0, 4) ?? [];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-8">
        {/* Back button */}
        <button
          onClick={() => navigate("/anime")}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Anime
        </button>

        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden h-64 md:h-80">
          {anime.bannerUrl || anime.posterUrl ? (
            <img
              src={anime.bannerUrl || anime.posterUrl}
              alt={anime.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-violet-900 to-cyan-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusCls}`}>{statusText}</span>
              <span className="text-xs px-2 py-0.5 rounded-full border border-violet-500/30 bg-violet-500/20 text-violet-300 font-medium">{anime.genre}</span>
              <span className="text-xs px-2 py-0.5 rounded-full border border-border/50 bg-card/50 text-muted-foreground font-medium capitalize">{anime.type}</span>
              {anime.releaseYear && (
                <span className="text-xs px-2 py-0.5 rounded-full border border-border/50 bg-card/50 text-muted-foreground font-medium">{anime.releaseYear}</span>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">{anime.title}</h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-[280px_1fr] gap-8">
          {/* Sidebar */}
          <div className="space-y-4">
            {/* Poster */}
            <div className="rounded-2xl overflow-hidden aspect-[2/3] bg-gradient-to-br from-violet-900/40 to-cyan-900/40">
              {anime.posterUrl ? (
                <img src={anime.posterUrl} alt={anime.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Tv2 className="w-16 h-16 text-violet-400/30" />
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <button
              onClick={() => watchlistMutation.mutate()}
              disabled={watchlistMutation.isPending}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all ${
                anime.isInWatchlist
                  ? "bg-violet-600/20 border border-violet-500/50 text-violet-300 hover:bg-red-600/20 hover:border-red-500/50 hover:text-red-400"
                  : "bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:opacity-90"
              }`}
            >
              <Heart className={`w-5 h-5 ${anime.isInWatchlist ? "fill-current" : ""}`} />
              {watchlistMutation.isPending ? "Updating..." : anime.isInWatchlist ? "In Watchlist" : "Add to Watchlist"}
            </button>

            {anime.trailerUrl && (
              <a
                href={anime.trailerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-border/50 glass-card text-foreground hover:border-violet-500/50 hover:text-violet-300 transition-all font-medium"
              >
                <Play className="w-5 h-5" /> Watch Trailer
              </a>
            )}

            {/* Meta Info */}
            <div className="glass-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="font-bold text-yellow-400">{anime.rating.toFixed(1)}</span>
                <span className="text-muted-foreground text-sm">/ 10</span>
              </div>
              {anime.episodes && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Tv2 className="w-4 h-4 text-violet-400" />
                  <span>{anime.episodes} episodes</span>
                </div>
              )}
              {anime.studio && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Building2 className="w-4 h-4 text-violet-400" />
                  <span>{anime.studio}</span>
                </div>
              )}
              {anime.releaseYear && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4 text-violet-400" />
                  <span>{anime.releaseYear}</span>
                </div>
              )}
              {anime.language && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Globe className="w-4 h-4 text-violet-400" />
                  <span>{anime.language}</span>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="space-y-6">
            {/* Description */}
            {anime.description && (
              <div className="glass-card rounded-2xl p-6">
                <h2 className="text-lg font-bold mb-3">About</h2>
                <p className="text-muted-foreground leading-relaxed">{anime.description}</p>
              </div>
            )}

            {/* Rate This Anime */}
            <div className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4">Rate This Anime</h2>
              <div className="flex items-center gap-2 flex-wrap">
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => submitRating(n)}
                    className={`w-10 h-10 rounded-xl font-bold text-sm transition-all border ${
                      userRating !== null && n <= userRating
                        ? "bg-yellow-500/30 border-yellow-500/50 text-yellow-400"
                        : "border-border/40 text-muted-foreground hover:border-yellow-500/50 hover:text-yellow-400"
                    }`}
                  >
                    {n}
                  </button>
                ))}
                {ratingSubmitted && (
                  <div className="flex items-center gap-1 text-green-400 text-sm ml-2">
                    <CheckCircle className="w-4 h-4" /> Rated!
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-3">Click a number to rate (1 = lowest, 10 = highest)</p>
            </div>

            {/* Related Anime */}
            {relatedAnime.length > 0 && (
              <div>
                <h2 className="text-lg font-bold mb-4">Related Anime</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {relatedAnime.map((a: any) => (
                    <AnimeCard key={a.id} anime={a} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
