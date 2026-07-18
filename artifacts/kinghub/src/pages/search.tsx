import { useState } from "react";
import { useLocation } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useGlobalSearch, GlobalSearchType } from "@workspace/api-client-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MovieCard } from "@/components/shared/movie-card";
import { GameCard } from "@/components/shared/game-card";
import { CourseCard } from "@/components/shared/course-card";
import { PostCard } from "@/components/shared/post-card";
import { Input } from "@/components/ui/input";
import { Search as SearchIcon, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "wouter";

export default function Search() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";
  
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [type, setType] = useState<GlobalSearchType>(GlobalSearchType.all);

  // Debounce logic
  useState(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);
    return () => clearTimeout(handler);
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      setDebouncedQuery(query);
    }
  };

  const { data: results, isLoading } = useGlobalSearch({
    q: debouncedQuery,
    type: type === GlobalSearchType.all ? undefined : type
  }, {
    query: {
      enabled: debouncedQuery.length > 0
    }
  });

  const renderResults = () => {
    if (!debouncedQuery) {
      return (
        <div className="text-center py-20">
          <SearchIcon className="h-16 w-16 mx-auto text-white/20 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Search KingHub</h3>
          <p className="text-muted-foreground">Find movies, games, courses, and people.</p>
        </div>
      );
    }

    if (isLoading) {
      return (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      );
    }

    if (!results || (
      !results.movies?.length && 
      !results.games?.length && 
      !results.courses?.length && 
      !results.users?.length && 
      !results.posts?.length
    )) {
      return (
        <div className="text-center py-20 glass-card rounded-2xl border-dashed border-white/20">
          <h3 className="text-xl font-bold text-white mb-2">No results found</h3>
          <p className="text-muted-foreground">Try adjusting your search terms.</p>
        </div>
      );
    }

    return (
      <div className="space-y-12 pb-20">
        {results.users && results.users.length > 0 && (type === GlobalSearchType.all || type === GlobalSearchType.users) && (
          <div>
            <h3 className="text-xl font-display font-bold text-white mb-4 flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-500" /> People
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {results.users.map(user => (
                <Link key={user.id} href={`/profile/${user.username}`}>
                  <div className="glass-card p-4 rounded-xl flex items-center gap-4 hover:border-purple-500/50 transition-colors cursor-pointer">
                    <Avatar className="h-12 w-12 border border-white/10">
                      <AvatarImage src={user.profilePhoto || undefined} />
                      <AvatarFallback className="bg-primary/20 text-primary">{user.fullName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="overflow-hidden">
                      <h4 className="font-bold text-white truncate">{user.fullName}</h4>
                      <p className="text-sm text-white/50 truncate">@{user.username}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {results.movies && results.movies.length > 0 && (type === GlobalSearchType.all || type === GlobalSearchType.movies) && (
          <div>
            <h3 className="text-xl font-display font-bold text-white mb-4 text-primary">Movies</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {results.movies.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </div>
        )}

        {results.games && results.games.length > 0 && (type === GlobalSearchType.all || type === GlobalSearchType.games) && (
          <div>
            <h3 className="text-xl font-display font-bold text-white mb-4 text-secondary">Games</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {results.games.map(game => (
                <GameCard key={game.id} game={game} />
              ))}
            </div>
          </div>
        )}

        {results.courses && results.courses.length > 0 && (type === GlobalSearchType.all || type === GlobalSearchType.courses) && (
          <div>
            <h3 className="text-xl font-display font-bold text-white mb-4 text-emerald-500">Courses</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {results.courses.map(course => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </div>
        )}

        {results.posts && results.posts.length > 0 && (type === GlobalSearchType.all || type === GlobalSearchType.posts) && (
          <div>
            <h3 className="text-xl font-display font-bold text-white mb-4">Posts</h3>
            <div className="space-y-4 max-w-2xl">
              {results.posts.map(post => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="mb-8 max-w-2xl mx-auto md:mx-0">
        <h1 className="text-3xl font-display font-bold text-white mb-6">Search</h1>
        
        <div className="relative mb-8">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            autoFocus
            type="search" 
            placeholder="Search the kingdom..." 
            className="pl-12 bg-white/5 border-white/10 focus-visible:ring-primary/50 rounded-2xl h-14 w-full text-lg shadow-[0_0_20px_rgba(0,0,0,0.2)]"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      <div className="mb-8 overflow-x-auto pb-2 custom-scrollbar">
        <Tabs value={type} onValueChange={(v) => setType(v as GlobalSearchType)} className="w-full">
          <TabsList className="bg-black/20 border border-white/10 p-1 h-auto inline-flex">
            <TabsTrigger value={GlobalSearchType.all} className="rounded-md px-6 py-2 data-[state=active]:bg-white/20 data-[state=active]:text-white">All</TabsTrigger>
            <TabsTrigger value={GlobalSearchType.movies} className="rounded-md px-6 py-2 data-[state=active]:bg-primary data-[state=active]:text-white">Movies</TabsTrigger>
            <TabsTrigger value={GlobalSearchType.games} className="rounded-md px-6 py-2 data-[state=active]:bg-secondary data-[state=active]:text-black">Games</TabsTrigger>
            <TabsTrigger value={GlobalSearchType.courses} className="rounded-md px-6 py-2 data-[state=active]:bg-emerald-500 data-[state=active]:text-white">Courses</TabsTrigger>
            <TabsTrigger value={GlobalSearchType.users} className="rounded-md px-6 py-2 data-[state=active]:bg-purple-500 data-[state=active]:text-white">People</TabsTrigger>
            <TabsTrigger value={GlobalSearchType.posts} className="rounded-md px-6 py-2 data-[state=active]:bg-orange-500 data-[state=active]:text-white">Posts</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {renderResults()}
    </AppLayout>
  );
}
