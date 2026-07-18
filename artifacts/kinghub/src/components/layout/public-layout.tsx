import { Link } from "wouter";
import { Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col selection:bg-primary/30">
      <header className="h-20 border-b border-white/5 bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-primary group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/40 transition-colors"></div>
              <Crown className="h-10 w-10 relative z-10 text-primary fill-primary/20" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight text-white">KingHub</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="hidden sm:flex hover:text-white">
              <Link href="/login">Log in</Link>
            </Button>
            <Button className="bg-gradient-brand hover:opacity-90 text-white border-0 shadow-[0_0_20px_rgba(108,99,255,0.4)]" asChild>
              <Link href="/register">Join the Kingdom</Link>
            </Button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      
      <footer className="py-12 border-t border-white/5 mt-auto bg-black/20">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6 text-primary">
            <Crown className="h-6 w-6 fill-primary/20" />
            <span className="font-display font-bold text-xl text-white">KingHub</span>
          </div>
          <p className="text-muted-foreground max-w-md mx-auto text-sm">
            The ultimate digital lounge where entertainment meets community. Movies, games, courses, and conversation — all in one royal place.
          </p>
          <div className="mt-8 pt-8 border-t border-white/5 text-xs text-white/40">
            &copy; {new Date().getFullYear()} KingHub. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
