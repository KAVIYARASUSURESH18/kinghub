import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AppLayout from "@/components/layout/app-layout";
import AnimeCard from "@/components/shared/anime-card";
import { Tv2, Sparkles, ChevronRight } from "lucide-react";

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

const GENRES = [
  "All",
  "Action",
  "Adventure",
  "Romance",
  "Sci-Fi",
  "Horror",
  "Comedy",
  "Slice of Life",
  "Mecha",
];
const STATUSES = ["All", "Ongoing", "Completed", "Upcoming"];

export default function AnimePage() {
  const [genre, setGenre] = useState("All");
  const [status, setStatus] = useState("All");
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data: trending, isLoading: trendingLoading } = useQuery({
    queryKey: ["anime-trending"],
    queryFn: () => apiFetch("/anime/trending"),
  });

  const animeQuery = ["anime", genre, status];
  const { data: animeList, isLoading } = useQuery({
    queryKey: animeQuery,
    queryFn: () => {
      const params = new URLSearchParams();
      if (genre !== "All") params.set("genre", genre);
      if (status !== "All") params.set("status", status.toLowerCase());
      const qs = params.toString();
      return apiFetch(qs ? `/anime?${qs}` : "/anime");
    },
  });

  function handleWatchlistToggle() {
    queryClient.invalidateQueries({ queryKey: ["anime-trending"] });
    queryClient.invalidateQueries({ queryKey: animeQuery });
  }

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-900/60 via-purple-900/40 to-cyan-900/40 border border-violet-500/20 p-8 md:p-12">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-60 h-60 bg-cyan-600 rounded-full blur-3xl" />
          </div>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-sm text-violet-300 mb-4">
              <Sparkles className="w-4 h-4" /> Japanese & Global Animation
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-3">
              🎌 <span className="text-gradient">Anime Hub</span>
            </h1>
            <p className="text-muted-foreground max-w-xl text-lg">
              Discover trending series, beloved classics, and upcoming seasons —
              all in one place.
            </p>
          </div>
        </div>

        {/* Trending Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              🔥 Trending Now
            </h2>
            <button
              onClick={() => navigate("/anime/watchlist")}
              className="flex items-center gap-1 text-sm text-violet-400 hover:text-violet-300 transition-colors"
            >
              My Watchlist <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          {trendingLoading ? (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="animate-pulse shrink-0 w-36">
                  <div className="aspect-[2/3] bg-muted/30 rounded-xl mb-2" />
                  <div className="h-3 bg-muted/30 rounded w-3/4" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
              {trending?.map((anime: any) => (
                <div key={anime.id} className="shrink-0 w-36 md:w-40">
                  <AnimeCard
                    anime={anime}
                    onWatchlistToggle={handleWatchlistToggle}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Genre Tabs */}
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {GENRES.map((g) => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  genre === g
                    ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/30"
                    : "glass-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          {/* Status filter */}
          <div className="flex gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                onClick={() => setStatus(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  status === s
                    ? s === "Ongoing"
                      ? "bg-cyan-500/20 border-cyan-500/50 text-cyan-400"
                      : s === "Completed"
                        ? "bg-green-500/20 border-green-500/50 text-green-400"
                        : s === "Upcoming"
                          ? "bg-orange-500/20 border-orange-500/50 text-orange-400"
                          : "bg-violet-500/20 border-violet-500/50 text-violet-400"
                    : "border-border/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Main Grid */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Tv2 className="w-5 h-5 text-violet-400" />
            {genre === "All" ? "All Anime" : `${genre} Anime`}
            {status !== "All" && ` — ${status}`}
          </h2>
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[2/3] bg-muted/30 rounded-xl mb-2" />
                  <div className="h-3 bg-muted/30 rounded w-3/4 mb-1" />
                  <div className="h-2 bg-muted/20 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : animeList && animeList.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {animeList.map((anime: any) => (
                <AnimeCard
                  key={anime.id}
                  anime={anime}
                  onWatchlistToggle={handleWatchlistToggle}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 glass-card rounded-2xl">
              <Tv2 className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">
                No anime found for this filter combination.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
