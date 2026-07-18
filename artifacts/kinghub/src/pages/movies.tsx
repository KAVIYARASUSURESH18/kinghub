import { useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { MovieCard } from "@/components/shared/movie-card";
import { useGetMovies, useGetTrendingMovies } from "@workspace/api-client-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Flame } from "lucide-react";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const CATEGORIES = ["All", "Action", "Comedy", "Thriller", "Horror", "Sci-Fi", "Anime", "Tamil", "Telugu", "Malayalam", "Hindi", "English"];

export default function Movies() {
  const [category, setCategory] = useState("All");
  
  const { data: trending } = useGetTrendingMovies();
  const { data: movies, isLoading } = useGetMovies({ 
    category: category === "All" ? undefined : category 
  });

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">Movies</h1>
        <p className="text-muted-foreground">Discover blockbusters, hidden gems, and regional hits.</p>
      </div>

      {/* Trending Section */}
      {trending && trending.length > 0 && (
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-6">
            <Flame className="h-6 w-6 text-rose-500" />
            <h2 className="text-2xl font-display font-bold text-white">Trending Now</h2>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {trending.slice(0, 6).map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        </div>
      )}

      {/* Explore Section */}
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-2xl font-display font-bold text-white">Explore</h2>
      </div>

      <ScrollArea className="w-full whitespace-nowrap mb-8 pb-4">
        <Tabs value={category} onValueChange={setCategory} className="w-full">
          <TabsList className="bg-white/5 border border-white/10 p-1 h-auto flex space-x-2">
            {CATEGORIES.map(cat => (
              <TabsTrigger 
                key={cat} 
                value={cat}
                className="rounded-full px-6 py-2 data-[state=active]:bg-primary data-[state=active]:text-white text-white/60 hover:text-white"
              >
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <ScrollBar orientation="horizontal" className="invisible" />
      </ScrollArea>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : movies?.length === 0 ? (
        <div className="text-center py-20 glass-card rounded-2xl border-dashed border-white/20">
          <h3 className="text-xl font-bold text-white mb-2">No movies found</h3>
          <p className="text-muted-foreground">We couldn't find any movies in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-20">
          {movies?.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
