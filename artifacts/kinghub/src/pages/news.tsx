import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { useQuery } from "@tanstack/react-query";
import {
  Newspaper, Film, Tv, Gamepad2, Cpu, BookOpen, ExternalLink, Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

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

function timeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = Date.now();
  const diff = Math.floor((now - date.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return date.toLocaleDateString();
}

const CATEGORIES = [
  { label: "All", icon: Newspaper },
  { label: "Movies", icon: Film },
  { label: "Anime", icon: Tv },
  { label: "Gaming", icon: Gamepad2 },
  { label: "Technology", icon: Cpu },
  { label: "Education", icon: BookOpen },
];

const categoryColors: Record<string, string> = {
  Movies: "bg-rose-500/20 text-rose-400 border-rose-500/30",
  Anime: "bg-[#6C63FF]/20 text-[#6C63FF] border-[#6C63FF]/30",
  Gaming: "bg-green-500/20 text-green-400 border-green-500/30",
  Technology: "bg-[#00D4FF]/20 text-[#00D4FF] border-[#00D4FF]/30",
  Education: "bg-amber-500/20 text-amber-400 border-amber-500/30",
};

function NewsCard({ article }: { article: any }) {
  const catClass = categoryColors[article.category] || "bg-white/10 text-white/60 border-white/10";
  return (
    <div className="glass-card rounded-2xl overflow-hidden flex flex-col group hover:bg-white/[0.04] transition-colors">
      {article.imageUrl && (
        <div className="relative h-44 overflow-hidden">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <Badge className={`absolute top-3 left-3 text-xs border ${catClass}`}>
            {article.category}
          </Badge>
        </div>
      )}
      <div className="p-4 flex flex-col flex-1">
        {!article.imageUrl && article.category && (
          <Badge className={`w-fit text-xs border mb-3 ${catClass}`}>
            {article.category}
          </Badge>
        )}
        <h3 className="font-bold text-white line-clamp-2 leading-snug mb-2 group-hover:text-[#6C63FF] transition-colors">
          {article.title}
        </h3>
        {article.summary && (
          <p className="text-sm text-white/60 line-clamp-3 mb-3 leading-relaxed flex-1">
            {article.summary}
          </p>
        )}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
          <div className="flex items-center gap-2 text-xs text-white/40">
            {article.sourceName && (
              <span className="font-medium text-white/60">{article.sourceName}</span>
            )}
            {article.createdAt && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {timeAgo(article.createdAt)}
              </span>
            )}
          </div>
          {article.sourceUrl && (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-[#00D4FF] hover:text-[#00D4FF]/80 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              Read <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function FeaturedCard({ article }: { article: any }) {
  const catClass = categoryColors[article.category] || "bg-white/10 text-white/60 border-white/10";
  return (
    <div className="relative rounded-2xl overflow-hidden glass-card group cursor-pointer h-72 md:h-80">
      {article.imageUrl ? (
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-[#6C63FF]/30 to-[#00D4FF]/20" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-6">
        <Badge className={`text-xs border mb-3 ${catClass}`}>{article.category}</Badge>
        <h2 className="text-xl md:text-2xl font-display font-black text-white mb-2 leading-tight max-w-2xl">
          {article.title}
        </h2>
        {article.summary && (
          <p className="text-white/70 text-sm line-clamp-2 mb-3 max-w-xl">{article.summary}</p>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-white/50">
            {article.sourceName && <span className="font-medium">{article.sourceName}</span>}
            {article.createdAt && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> {timeAgo(article.createdAt)}
              </span>
            )}
          </div>
          {article.sourceUrl && (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-sm text-[#00D4FF] hover:text-[#00D4FF]/80 font-medium transition-colors"
            >
              Read More <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="glass-card rounded-2xl overflow-hidden animate-pulse">
      <div className="h-44 bg-white/5" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-white/5 rounded w-1/4" />
        <div className="h-5 bg-white/5 rounded w-full" />
        <div className="h-5 bg-white/5 rounded w-4/5" />
        <div className="h-4 bg-white/5 rounded w-3/5" />
      </div>
    </div>
  );
}

export default function News() {
  const [category, setCategory] = useState("All");

  const { data: featured } = useQuery({
    queryKey: ["news", "featured"],
    queryFn: () => apiFetch("/news/featured"),
  });

  const { data: newsData, isLoading } = useQuery({
    queryKey: ["news", "list", category],
    queryFn: () => {
      const qs = category !== "All" ? `?category=${encodeURIComponent(category)}` : "";
      return apiFetch(`/news${qs}`);
    },
  });

  const featuredList: any[] = Array.isArray(featured) ? featured : featured ? [featured] : [];
  const newsList: any[] = Array.isArray(newsData) ? newsData : [];

  return (
    <AppLayout>
      {/* Header */}
      <div className="mb-8 relative">
        <div className="absolute -top-4 -left-4 w-64 h-64 bg-[#00D4FF]/8 rounded-full blur-3xl pointer-events-none" />
        <h1 className="text-3xl md:text-5xl font-display font-black text-white mb-2 relative">
          📰 News Hub
        </h1>
        <p className="text-muted-foreground">Stay updated with movies, anime, gaming & tech.</p>
      </div>

      {/* Featured Section */}
      {featuredList.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-display font-bold text-white mb-5 flex items-center gap-2">
            <span className="w-1 h-6 bg-gradient-to-b from-[#6C63FF] to-[#00D4FF] rounded-full" />
            Featured
          </h2>
          <div className={featuredList.length > 1 ? "grid grid-cols-1 md:grid-cols-2 gap-4" : ""}>
            {featuredList.slice(0, 2).map((article: any) => (
              <FeaturedCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      )}

      {/* Category Tabs */}
      <ScrollArea className="w-full whitespace-nowrap mb-8 pb-1">
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList className="bg-white/5 border border-white/10 p-1 h-auto flex space-x-1">
            {CATEGORIES.map(({ label, icon: Icon }) => (
              <TabsTrigger
                key={label}
                value={label}
                className="rounded-full px-5 py-2 flex items-center gap-2 data-[state=active]:bg-[#6C63FF] data-[state=active]:text-white text-white/60 hover:text-white whitespace-nowrap"
              >
                <Icon className="w-4 h-4" />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <ScrollBar orientation="horizontal" className="invisible" />
      </ScrollArea>

      {/* News Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : newsList.length === 0 ? (
        <div className="text-center py-24 glass-card rounded-2xl border border-dashed border-white/20">
          <Newspaper className="w-12 h-12 mx-auto text-white/20 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No news found</h3>
          <p className="text-muted-foreground">Try a different category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
          {newsList.map((article: any) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
