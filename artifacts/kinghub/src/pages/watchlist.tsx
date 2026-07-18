import { AppLayout } from "@/components/layout/app-layout";
import { useGetWatchlist, useGetGameWishlist } from "@workspace/api-client-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MovieCard } from "@/components/shared/movie-card";
import { GameCard } from "@/components/shared/game-card";
import { Bookmark, Film, Gamepad2 } from "lucide-react";

export default function Watchlist() {
  const { data: watchlist, isLoading: isMoviesLoading } = useGetWatchlist();
  const { data: wishlist, isLoading: isGamesLoading } = useGetGameWishlist();

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2 flex items-center gap-3">
          <Bookmark className="h-8 w-8 text-primary" /> My Collection
        </h1>
        <p className="text-muted-foreground">Everything you've saved for later.</p>
      </div>

      <Tabs defaultValue="movies" className="w-full">
        <TabsList className="bg-black/20 border border-white/10 p-1 mb-8">
          <TabsTrigger value="movies" className="rounded-md px-8 data-[state=active]:bg-primary data-[state=active]:text-white flex items-center gap-2">
            <Film className="w-4 h-4" /> Movies
          </TabsTrigger>
          <TabsTrigger value="games" className="rounded-md px-8 data-[state=active]:bg-secondary data-[state=active]:text-black flex items-center gap-2">
            <Gamepad2 className="w-4 h-4" /> Games
          </TabsTrigger>
        </TabsList>

        <TabsContent value="movies" className="mt-0 outline-none">
          {isMoviesLoading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
          ) : !watchlist || watchlist.length === 0 ? (
            <div className="text-center py-20 glass-card rounded-2xl border-dashed border-white/20">
              <h3 className="text-xl font-bold text-white mb-2">Your watchlist is empty</h3>
              <p className="text-muted-foreground">Discover movies to add them to your collection.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {watchlist.map((movie) => (
                <MovieCard key={movie.id} movie={{ ...movie, isInWatchlist: true }} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="games" className="mt-0 outline-none">
          {isGamesLoading ? (
            <div className="flex justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-secondary border-t-transparent" />
            </div>
          ) : !wishlist || wishlist.length === 0 ? (
            <div className="text-center py-20 glass-card rounded-2xl border-dashed border-white/20">
              <h3 className="text-xl font-bold text-white mb-2">Your wishlist is empty</h3>
              <p className="text-muted-foreground">Find epic games to add them to your collection.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {wishlist.map((game) => (
                <GameCard key={game.id} game={{ ...game, isInWishlist: true }} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </AppLayout>
  );
}
