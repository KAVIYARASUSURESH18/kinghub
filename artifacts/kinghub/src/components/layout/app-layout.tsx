import { Link, useLocation } from "wouter";
import {
  Film,
  Gamepad2,
  BookOpen,
  Users,
  Bot,
  Bell,
  Home,
  Settings,
  Search,
  LogOut,
  User as UserIcon,
  Crown,
  Moon,
  Sun,
  Menu,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useTheme } from "@/context/theme-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useGetDashboard, useLogout } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";

function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { data: dashboardData } = useGetDashboard();

  const unreadNotifications = dashboardData?.unreadNotifications || 0;

  const navItems = [
    { title: "Home", url: "/dashboard", icon: Home },
    { title: "Movies", url: "/movies", icon: Film },
    { title: "Games", url: "/games", icon: Gamepad2 },
    { title: "Courses", url: "/courses", icon: BookOpen },
    { title: "Community", url: "/feed", icon: Users },
    { title: "AI Chatbot", url: "/chatbot", icon: Bot },
    {
      title: "Notifications",
      url: "/notifications",
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : null,
    },
    { title: "Profile", url: `/profile/${user?.username}`, icon: UserIcon },
    { title: "Settings", url: "/settings", icon: Settings },
  ];

  return (
    <Sidebar className="border-r-white/5">
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2 text-primary">
          <Crown className="h-8 w-8 text-primary fill-primary/20" />
          <span className="font-display font-bold text-xl tracking-tight text-white">KingHub</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url || (location.startsWith(item.url) && item.url !== "/dashboard")}
                    tooltip={item.title}
                  >
                    <Link href={item.url} className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <item.icon className="h-5 w-5" />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <Badge variant="default" className="ml-auto h-5 px-1.5 flex items-center justify-center rounded-full text-xs">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 pb-6">
        <div className="glass-card rounded-xl p-4 flex items-center gap-3 border-primary/20">
          <Avatar className="h-10 w-10 border border-primary/30">
            <AvatarImage src={user?.profilePhoto || undefined} />
            <AvatarFallback className="bg-primary/20 text-primary">{user?.fullName?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-white/50 truncate">@{user?.username}</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function TopNav() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const logoutMutation = useLogout();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        logout();
        setLocation("/login");
      },
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-16 border-b border-white/5 bg-background/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center gap-4 flex-1">
        <SidebarTrigger className="-ml-2" />
        <form onSubmit={handleSearch} className="max-w-md w-full relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search movies, games, courses, users..." 
            className="pl-10 bg-white/5 border-white/10 focus-visible:ring-primary/50 rounded-full h-10 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        
        <Button variant="ghost" size="icon" className="rounded-full relative" asChild>
          <Link href="/notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-primary rounded-full"></span>
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border border-primary/30 cursor-pointer hover:opacity-80 transition-opacity">
                <AvatarImage src={user?.profilePhoto || undefined} />
                <AvatarFallback className="bg-primary/20 text-primary">{user?.fullName?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.fullName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  @{user?.username}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/profile/${user?.username}`} className="cursor-pointer flex items-center">
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings" className="cursor-pointer flex items-center">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

import { Link, useLocation } from "wouter";
import {
  Film,
  Gamepad2,
  BookOpen,
  Users,
  Bot,
  Bell,
  Home,
  Settings,
  Search,
  LogOut,
  User as UserIcon,
  Crown,
  Moon,
  Sun,
  Menu,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useTheme } from "@/context/theme-context";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useGetDashboard, useLogout } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";

function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { data: dashboardData } = useGetDashboard();

  const unreadNotifications = dashboardData?.unreadNotifications || 0;

  const navItems = [
    { title: "Home", url: "/dashboard", icon: Home },
    { title: "Movies", url: "/movies", icon: Film },
    { title: "Games", url: "/games", icon: Gamepad2 },
    { title: "Courses", url: "/courses", icon: BookOpen },
    { title: "Community", url: "/feed", icon: Users },
    { title: "AI Chatbot", url: "/chatbot", icon: Bot },
    {
      title: "Notifications",
      url: "/notifications",
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : null,
    },
    { title: "Profile", url: `/profile/${user?.username}`, icon: UserIcon },
    { title: "Settings", url: "/settings", icon: Settings },
  ];

  return (
    <Sidebar className="border-r-white/5">
      <SidebarHeader className="p-4">
        <Link href="/dashboard" className="flex items-center gap-2 text-primary">
          <Crown className="h-8 w-8 text-primary fill-primary/20" />
          <span className="font-display font-bold text-xl tracking-tight text-white">KingHub</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url || (location.startsWith(item.url) && item.url !== "/dashboard")}
                    tooltip={item.title}
                  >
                    <Link href={item.url} className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <item.icon className="h-5 w-5" />
                        <span>{item.title}</span>
                      </div>
                      {item.badge && (
                        <Badge variant="default" className="ml-auto h-5 px-1.5 flex items-center justify-center rounded-full text-xs">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4 pb-6">
        <div className="glass-card rounded-xl p-4 flex items-center gap-3 border-primary/20">
          <Avatar className="h-10 w-10 border border-primary/30">
            <AvatarImage src={user?.profilePhoto || undefined} />
            <AvatarFallback className="bg-primary/20 text-primary">{user?.fullName?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
            <p className="text-xs text-white/50 truncate">@{user?.username}</p>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

function TopNav() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const logoutMutation = useLogout();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        logout();
        setLocation("/login");
      },
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-16 border-b border-white/5 bg-background/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 lg:px-8">
      <div className="flex items-center gap-4 flex-1">
        <SidebarTrigger className="-ml-2" />
        <form onSubmit={handleSearch} className="max-w-md w-full relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search movies, games, courses, users..." 
            className="pl-10 bg-white/5 border-white/10 focus-visible:ring-primary/50 rounded-full h-10 w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="rounded-full"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
        
        <Button variant="ghost" size="icon" className="rounded-full relative" asChild>
          <Link href="/notifications">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-primary rounded-full"></span>
          </Link>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-10 w-10 rounded-full">
              <Avatar className="h-10 w-10 border border-primary/30 cursor-pointer hover:opacity-80 transition-opacity">
                <AvatarImage src={user?.profilePhoto || undefined} />
                <AvatarFallback className="bg-primary/20 text-primary">{user?.fullName?.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.fullName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  @{user?.username}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/profile/${user?.username}`} className="cursor-pointer flex items-center">
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/settings" className="cursor-pointer flex items-center">
                <Settings className="mr-2 h-4 w-4" />
                <span>Settings</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-[100dvh] w-full bg-background selection:bg-primary/30 text-foreground overflow-hidden">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 max-h-[100dvh] overflow-y-auto">
          <TopNav />
          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
  return (
    <SidebarProvider>
      <div className="flex min-h-[100dvh] w-full bg-background selection:bg-primary/30 text-foreground overflow-hidden">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 max-h-[100dvh] overflow-y-auto">
          <TopNav />
          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto w-full">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
