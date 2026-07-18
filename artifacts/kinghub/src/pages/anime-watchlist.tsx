import { Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { AnimeCard } from "@/components/shared/anime-card";
import { useQuery } from "@tanstack/react-query";
import { Bookmark, Tv } from "lucide-react";
import { Button } from "@/components/ui/button";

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

function SkeletonCard() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] rounded-xl bg-white/5 mb-3" />
      <div className="h-4 bg-white/5 rounded mb-2 w-3/4" />
      <div className="h-3 bg-white/5 rounded w-1/2" />
    </div>
  );
}

export default function AnimeWatchlist() {
  const { data, isLoading } = useQuery({
    queryKey: ["anime-watchlist"],
    queryFn: () => apiFetch("/anime/watchlist"),
  });

  const watchlist: any[] = Array.isArray(data) ? data : [];

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Bookmark className="h-8 w-8 text-[#6C63FF]" /> My Anime Watchlist
        </h1>
        <p className="text-muted-foreground">
          Anime you've saved to watch later.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : watchlist.length === 0 ? (
        <div className="text-center py-24 glass-card rounded-2xl border border-dashed border-white/20 flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-[#6C63FF]/10 flex items-center justify-center">
            <Tv className="w-10 h-10 text-[#6C63FF]/50" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Your anime watchlist is empty</h3>
            <p className="text-muted-foreground mb-6">
              Browse the Anime Hub and add shows you want to watch.
            </p>
            <Button asChild className="bg-[#6C63FF] text-white hover:bg-[#6C63FF]/90 rounded-full px-8 shadow-[0_0_20px_rgba(108,99,255,0.3)]">
              <Link href="/anime">Browse Anime</Link>
            </Button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-white/40 text-sm mb-6">{watchlist.length} title{watchlist.length !== 1 ? "s" : ""} saved</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-20">
            {watchlist.map((anime: any) => (
              <AnimeCard key={anime.id} anime={{ ...anime, isInWatchlist: true }} />
            ))}
          </div>
        </>
      )}
    </AppLayout>
  );
}
