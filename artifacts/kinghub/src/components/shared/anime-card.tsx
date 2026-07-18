import { useLocation } from "wouter";
import { Star, Tv, Plus, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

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

const statusColors: Record<string, string> = {
  ongoing: "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
  upcoming: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

const [, setLocation] = useLocation();
export default function AnimeCard({ anime }: { anime: any }) {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const addMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/anime/${anime.id}/watchlist`, { method: "POST" }),
    onSuccess: () => {
      toast({
        title: "Added to watchlist",
        description: `${anime.title} added.`,
      });
      queryClient.invalidateQueries({ queryKey: ["anime"] });
      queryClient.invalidateQueries({ queryKey: ["anime-watchlist"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/anime/${anime.id}/watchlist`, { method: "DELETE" }),
    onSuccess: () => {
      toast({
        title: "Removed from watchlist",
        description: `${anime.title} removed.`,
      });
      queryClient.invalidateQueries({ queryKey: ["anime"] });
      queryClient.invalidateQueries({ queryKey: ["anime-watchlist"] });
    },
  });

  const handleWatchlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (anime.isInWatchlist) {
      removeMutation.mutate();
    } else {
      addMutation.mutate();
    }
  };

  const status = (anime.status || "").toLowerCase();
  const statusClass =
    statusColors[status] || "bg-white/10 text-white/60 border-white/10";

  return (
    <div
      className="group cursor-pointer"
      onClick={() => setLocation(`/anime/${anime.id}`)}
    >
      <div className="relative aspect-[2/3] rounded-xl overflow-hidden glass-card mb-3">
        {anime.posterUrl ? (
          <img
            src={anime.posterUrl}
            alt={anime.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#6C63FF]/30 to-[#00D4FF]/20 flex items-center justify-center">
            <Tv className="w-12 h-12 text-white/20" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />

        {/* Rating badge */}
        <div className="absolute top-2 right-2">
          <Badge className="bg-black/60 backdrop-blur-md text-white border-0 text-xs">
            <Star className="w-3 h-3 mr-1 fill-[#6C63FF] text-[#6C63FF]" />
            {anime.rating ?? "N/A"}
          </Badge>
        </div>

        {/* Status badge */}
        {anime.status && (
          <div className="absolute top-2 left-2">
            <Badge className={`text-xs border backdrop-blur-md ${statusClass}`}>
              {anime.status}
            </Badge>
          </div>
        )}

        {/* Watchlist button overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-3 transform translate-y-2 group-hover:translate-y-0 transition-transform">
          <Button
            className="w-full bg-[#6C63FF]/80 hover:bg-[#6C63FF] backdrop-blur-sm text-white text-sm shadow-[0_0_15px_rgba(108,99,255,0.4)]"
            onClick={handleWatchlist}
            disabled={addMutation.isPending || removeMutation.isPending}
          >
            {anime.isInWatchlist ? (
              <>
                <Check className="w-4 h-4 mr-1" /> In Watchlist
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-1" /> Watchlist
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Info below card */}
      <h3 className="font-bold text-white line-clamp-2 text-sm leading-tight group-hover:text-[#6C63FF] transition-colors mb-1">
        {anime.title}
      </h3>
      <div className="flex items-center justify-between gap-1 flex-wrap">
        {anime.genre && (
          <Badge className="bg-[#6C63FF]/20 text-[#6C63FF] border-[#6C63FF]/30 text-xs px-2 py-0">
            {anime.genre}
          </Badge>
        )}
        {anime.episodes != null && (
          <span className="text-xs text-white/50 flex items-center gap-1">
            <Tv className="w-3 h-3" /> {anime.episodes} ep
          </span>
        )}
      </div>
    </div>
  );
}
