import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { AuthProvider } from '@/context/auth-context';
import { ThemeProvider } from '@/context/theme-context';
import { ProtectedRoute } from '@/context/protected-route';

import Home from '@/pages/home';
import Login from '@/pages/login';
import Register from '@/pages/register';
import Dashboard from '@/pages/dashboard';
import Feed from '@/pages/feed';
import Movies from '@/pages/movies';
import MovieDetail from '@/pages/movie-detail';
import Games from '@/pages/games';
import GameDetail from '@/pages/game-detail';
import Courses from '@/pages/courses';
import CourseDetail from '@/pages/course-detail';
import Profile from '@/pages/profile';
import Search from '@/pages/search';
import Chatbot from '@/pages/chatbot';
import Notifications from '@/pages/notifications';
import Settings from '@/pages/settings';
import Watchlist from '@/pages/watchlist';
import Admin from '@/pages/admin';
import Anime from '@/pages/anime';
import AnimeDetail from '@/pages/anime-detail';
import AnimeWatchlist from '@/pages/anime-watchlist';
import News from '@/pages/news';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Protected({ component: Component }: { component: any }) {
  return (
    <ProtectedRoute>
      <Component />
    </ProtectedRoute>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />

      <Route path="/dashboard"><Protected component={Dashboard} /></Route>
      <Route path="/feed"><Protected component={Feed} /></Route>

      <Route path="/movies"><Protected component={Movies} /></Route>
      <Route path="/movies/watchlist"><Protected component={Watchlist} /></Route>
      <Route path="/movies/:id"><Protected component={MovieDetail} /></Route>

      <Route path="/anime/watchlist"><Protected component={AnimeWatchlist} /></Route>
      <Route path="/anime"><Protected component={Anime} /></Route>
      <Route path="/anime/:id"><Protected component={AnimeDetail} /></Route>

      <Route path="/games"><Protected component={Games} /></Route>
      <Route path="/games/:id"><Protected component={GameDetail} /></Route>

      <Route path="/courses"><Protected component={Courses} /></Route>
      <Route path="/courses/:id"><Protected component={CourseDetail} /></Route>

      <Route path="/news"><Protected component={News} /></Route>

      <Route path="/profile/:username"><Protected component={Profile} /></Route>
      <Route path="/search"><Protected component={Search} /></Route>
      <Route path="/chatbot"><Protected component={Chatbot} /></Route>
      <Route path="/notifications"><Protected component={Notifications} /></Route>
      <Route path="/settings"><Protected component={Settings} /></Route>
      <Route path="/admin"><Protected component={Admin} /></Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
