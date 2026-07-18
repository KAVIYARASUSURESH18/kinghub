import { Link } from "wouter";
import { Crown } from "lucide-react";

export function AuthLayout({ children, title, subtitle }: { children: React.ReactNode, title: string, subtitle: string }) {
  return (
    <div className="min-h-[100dvh] flex bg-background selection:bg-primary/30 relative">
      {/* Abstract background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] mix-blend-screen"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/10 rounded-full blur-[120px] mix-blend-screen"></div>
      </div>
      
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <div className="w-full max-w-[420px]">
          <div className="flex justify-center mb-8">
            <Link href="/" className="flex items-center gap-3 text-primary group">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/40 transition-colors"></div>
                <Crown className="h-12 w-12 relative z-10 text-primary fill-primary/20" />
              </div>
            </Link>
          </div>
          
          <div className="glass-card rounded-2xl p-6 sm:p-10 border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
            <div className="text-center mb-8">
              <h1 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">{title}</h1>
              <p className="text-muted-foreground">{subtitle}</p>
            </div>
            
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
