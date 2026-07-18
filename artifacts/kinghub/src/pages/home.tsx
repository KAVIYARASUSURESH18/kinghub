import { Link } from "wouter";
import { PublicLayout } from "@/components/layout/public-layout";
import { Button } from "@/components/ui/button";
import { Crown, Film, Gamepad2, BookOpen, Users, Bot, ArrowRight, Zap, Globe, Sparkles } from "lucide-react";
import { useGetTrendingMovies, useGetTrendingGames, useGetPopularCourses } from "@workspace/api-client-react";

export default function Home() {
  const { data: movies } = useGetTrendingMovies();
  const { data: games } = useGetTrendingGames();
  const { data: courses } = useGetPopularCourses();

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden flex items-center min-h-[80vh]">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[150px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }}></div>
          <div className="absolute bottom-[10%] right-[10%] w-[600px] h-[600px] bg-secondary/15 rounded-full blur-[150px] mix-blend-screen animate-pulse" style={{ animationDuration: '10s' }}></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <Badge className="mb-6 mx-auto bg-white/5 hover:bg-white/10 border-white/10 text-white backdrop-blur-sm px-4 py-1.5 text-sm font-medium transition-all">
            <Sparkles className="h-4 w-4 mr-2 text-secondary" />
            The new era of social entertainment
          </Badge>
          
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black text-white tracking-tighter mb-6 leading-[1.1] max-w-5xl mx-auto">
            Entertainment meets <span className="text-gradient">Community.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed">
            Stop switching apps. Discover movies, track games, master courses, and connect with people who share your vibe — all in one premium digital lounge.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" className="bg-gradient-brand hover:opacity-90 text-white border-0 shadow-[0_0_30px_rgba(108,99,255,0.4)] h-14 px-8 text-lg w-full sm:w-auto" asChild>
              <Link href="/register">
                Enter KingHub <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 text-lg border-white/10 hover:bg-white/5 text-white w-full sm:w-auto glass-card" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>

          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 max-w-4xl mx-auto opacity-70">
            <div className="flex flex-col items-center gap-2">
              <Film className="h-8 w-8 text-white/80" />
              <span className="text-sm font-medium">Trending Movies</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Gamepad2 className="h-8 w-8 text-white/80" />
              <span className="text-sm font-medium">Epic Games</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <BookOpen className="h-8 w-8 text-white/80" />
              <span className="text-sm font-medium">Top Courses</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Bot className="h-8 w-8 text-white/80" />
              <span className="text-sm font-medium">AI Assistant</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-24 bg-black/40 border-y border-white/5 relative z-10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-4">Everything you love. <br/><span className="text-white/40">In one place.</span></h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard 
              icon={Film} 
              title="Cinephile Hub" 
              desc="Discover trending movies, build your watchlist, rate your favorites, and read reviews from the community."
              color="from-rose-500/20 to-purple-600/20"
            />
            <FeatureCard 
              icon={Gamepad2} 
              title="Gamer's Vault" 
              desc="Explore epic games across all platforms. Save to your wishlist and connect with co-op players."
              color="from-blue-500/20 to-cyan-500/20"
            />
            <FeatureCard 
              icon={BookOpen} 
              title="Learning Center" 
              desc="Level up your skills with popular courses. Track your progress and share your certificates."
              color="from-emerald-500/20 to-teal-500/20"
            />
            <FeatureCard 
              icon={Users} 
              title="Vibrant Community" 
              desc="A social feed designed for culture. Post updates, share media, and discuss your passions."
              color="from-orange-500/20 to-red-500/20"
            />
            <FeatureCard 
              icon={Bot} 
              title="AI Companion" 
              desc="Chat with your personal KingHub AI. Get recommendations, ask questions, or just hang out."
              color="from-primary/20 to-secondary/20"
              className="md:col-span-2 lg:col-span-2"
            />
          </div>
        </div>
      </section>

      {/* Preview Section */}
      <section className="py-32 relative z-10">
        <div className="container mx-auto px-4">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">Trending Now</h2>
              <p className="text-muted-foreground">What the kingdom is watching, playing, and learning.</p>
            </div>
            <Button variant="ghost" className="hidden sm:flex" asChild>
              <Link href="/register">See all <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {movies?.slice(0, 2).map(movie => (
              <div key={movie.id} className="group relative aspect-[2/3] rounded-xl overflow-hidden glass-card">
                <img src={movie.posterUrl} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-4">
                  <Badge variant="secondary" className="w-fit mb-2 bg-primary/80 text-white border-0 backdrop-blur-md">Movie</Badge>
                  <h3 className="text-white font-bold truncate">{movie.title}</h3>
                </div>
              </div>
            ))}
            {games?.slice(0, 2).map(game => (
              <div key={game.id} className="group relative aspect-[2/3] rounded-xl overflow-hidden glass-card">
                <img src={game.bannerUrl} alt={game.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-4">
                  <Badge variant="secondary" className="w-fit mb-2 bg-secondary/80 text-white border-0 backdrop-blur-md">Game</Badge>
                  <h3 className="text-white font-bold truncate">{game.title}</h3>
                </div>
              </div>
            ))}
            {courses?.slice(0, 2).map(course => (
              <div key={course.id} className="group relative aspect-[2/3] rounded-xl overflow-hidden glass-card">
                <img src={course.imageUrl} alt={course.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-4">
                  <Badge variant="secondary" className="w-fit mb-2 bg-emerald-500/80 text-white border-0 backdrop-blur-md">Course</Badge>
                  <h3 className="text-white font-bold truncate">{course.title}</h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden z-10">
        <div className="container mx-auto px-4">
          <div className="glass-card rounded-[2rem] p-8 md:p-16 text-center max-w-5xl mx-auto relative overflow-hidden border-primary/30">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10"></div>
            
            <div className="relative z-10">
              <Crown className="h-16 w-16 mx-auto text-primary mb-6" />
              <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">Ready to claim your throne?</h2>
              <p className="text-xl text-white/70 mb-10 max-w-2xl mx-auto">
                Join thousands of users who have already made KingHub their daily destination for entertainment and connection.
              </p>
              <Button size="lg" className="bg-white text-black hover:bg-white/90 h-14 px-10 text-lg rounded-full font-bold shadow-[0_0_30px_rgba(255,255,255,0.3)]" asChild>
                <Link href="/register">Create Free Account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

// Need to import Badge, let's create a local one or import from ui
import { Badge } from "@/components/ui/badge";

function FeatureCard({ icon: Icon, title, desc, color, className = "" }: any) {
  return (
    <div className={`glass-card rounded-2xl p-8 group hover:bg-white/[0.02] transition-colors ${className}`}>
      <div className={`h-14 w-14 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-6 border border-white/10 group-hover:scale-110 transition-transform`}>
        <Icon className="h-7 w-7 text-white" />
      </div>
      <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
