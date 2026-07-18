import { useGetDashboard } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { MovieCard } from "@/components/shared/movie-card";
import { GameCard } from "@/components/shared/game-card";
import { CourseCard } from "@/components/shared/course-card";
import { PostCard } from "@/components/shared/post-card";
import { Link } from "wouter";
import { ArrowRight, Sparkles, TrendingUp, Compass, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";

import useEmblaCarousel from "embla-carousel-react";
import { useEffect } from "react";

function CarouselSection({ title, subtitle, icon: Icon, children, linkTo }: any) {
  const [emblaRef] = useEmblaCarousel({ dragFree: true, containScroll: "trimSnaps" });

  return (
    <section className="mb-12">
      <div className="flex items-end justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
            <Icon className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-display font-bold text-white">{title}</h2>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </div>
        {linkTo && (
          <Button variant="ghost" className="text-white/60 hover:text-white" asChild>
            <Link href={linkTo}>View all <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        )}
      </div>
      
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-4 -ml-4 pl-4 pb-4">
          {children}
        </div>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useGetDashboard();

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[50vh]">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </AppLayout>
    );
  }

  if (!data) return null;

  return (
    <AppLayout>
      {/* Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden glass-card mb-10 border-primary/20">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-transparent to-secondary/10"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] -mr-20 -mt-20"></div>
        
        <div className="relative z-10 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-xs font-medium text-white mb-4">
              <Sparkles className="h-3 w-3 text-secondary" />
              Welcome back to your kingdom
            </div>
            <h1 className="text-4xl md:text-5xl font-display font-black text-white mb-4">
              Hello, <span className="text-gradient">{user?.fullName?.split(" ")[0]}</span>
            </h1>
            <p className="text-lg text-white/70 max-w-xl">
              Your daily digest of trending entertainment and community updates is ready.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Button size="lg" className="bg-white text-black hover:bg-white/90 h-12" asChild>
              <Link href="/feed">Community Feed</Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 border-white/20 hover:bg-white/10" asChild>
              <Link href="/chatbot">Talk to AI</Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Movies */}
          {data.trendingMovies && data.trendingMovies.length > 0 && (
            <CarouselSection title="Trending Movies" subtitle="What everyone's watching right now" icon={Flame} linkTo="/movies">
              {data.trendingMovies.map((movie) => (
                <div key={movie.id} className="flex-[0_0_160px] sm:flex-[0_0_200px] md:flex-[0_0_240px]">
                  <MovieCard movie={movie} />
                </div>
              ))}
            </CarouselSection>
          )}

          {/* Games */}
          {data.trendingGames && data.trendingGames.length > 0 && (
            <CarouselSection title="Epic Games" subtitle="Top rated picks for you" icon={TrendingUp} linkTo="/games">
              {data.trendingGames.map((game) => (
                <div key={game.id} className="flex-[0_0_280px] sm:flex-[0_0_320px]">
                  <GameCard game={game} />
                </div>
              ))}
            </CarouselSection>
          )}

          {/* Courses */}
          {data.popularCourses && data.popularCourses.length > 0 && (
            <CarouselSection title="Master a Skill" subtitle="Popular courses this week" icon={Compass} linkTo="/courses">
              {data.popularCourses.map((course) => (
                <div key={course.id} className="flex-[0_0_280px] sm:flex-[0_0_320px]">
                  <CourseCard course={course} />
                </div>
              ))}
            </CarouselSection>
          )}
        </div>

        {/* Feed Preview Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-24">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-rose-500 animate-pulse"></div>
                Live Feed
              </h2>
              <Button variant="link" className="text-primary h-auto p-0" asChild>
                <Link href="/feed">See all</Link>
              </Button>
            </div>
            
            <div className="space-y-4">
              {data.recentPosts?.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
              
              {(!data.recentPosts || data.recentPosts.length === 0) && (
                <div className="glass-card rounded-xl p-8 text-center border-dashed border-white/20">
                  <p className="text-muted-foreground mb-4">No recent activity.</p>
                  <Button variant="outline" asChild>
                    <Link href="/feed">Create a post</Link>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
