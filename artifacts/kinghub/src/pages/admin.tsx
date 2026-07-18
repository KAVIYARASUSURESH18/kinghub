import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/context/auth-context";
import { useLocation } from "wouter";
import {
  Users, Film, Gamepad2, BookOpen, FileText, TrendingUp, BarChart3,
  Shield, Trash2, Plus, Edit, Eye, AlertTriangle, ChevronRight,
  Activity, Star, Heart, MessageCircle
} from "lucide-react";

const API_BASE = "/api";

function apiFetch(path: string, options?: RequestInit) {
  const token = localStorage.getItem("kinghub_token");
  return fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options?.headers,
    },
  }).then((r) => r.json());
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: number; color: string }) {
  return (
    <div className="glass-card rounded-2xl p-6 flex items-center gap-4">
      <div className={`p-3 rounded-xl bg-gradient-to-br ${color}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value.toLocaleString()}</p>
      </div>
    </div>
  );
}

type AdminTab = "overview" | "users" | "movies" | "games" | "courses" | "posts" | "analytics";

export default function AdminPage() {
  const { user, isLoggedIn } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const queryClient = useQueryClient();

  // Redirect non-admins
  if (!isLoggedIn) {
    navigate("/login");
    return null;
  }
  if (user && user.username !== "admin" && user.id !== 1) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center glass-card rounded-2xl p-10">
          <Shield className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">You do not have admin privileges.</p>
        </div>
      </div>
    );
  }

  const { data: stats } = useQuery({ queryKey: ["admin-stats"], queryFn: () => apiFetch("/admin/stats") });
  const { data: analytics } = useQuery({ queryKey: ["admin-analytics"], queryFn: () => apiFetch("/admin/analytics"), enabled: activeTab === "analytics" });
  const { data: adminUsers } = useQuery({ queryKey: ["admin-users"], queryFn: () => apiFetch("/admin/users"), enabled: activeTab === "users" });
  const { data: adminMovies } = useQuery({ queryKey: ["admin-movies"], queryFn: () => apiFetch("/admin/movies"), enabled: activeTab === "movies" });
  const { data: adminGames } = useQuery({ queryKey: ["admin-games"], queryFn: () => apiFetch("/admin/games"), enabled: activeTab === "games" });
  const { data: adminCourses } = useQuery({ queryKey: ["admin-courses"], queryFn: () => apiFetch("/admin/courses"), enabled: activeTab === "courses" });
  const { data: adminPosts } = useQuery({ queryKey: ["admin-posts"], queryFn: () => apiFetch("/admin/posts"), enabled: activeTab === "posts" });

  const deleteUser = useMutation({ mutationFn: (id: number) => apiFetch(`/admin/users/${id}`, { method: "DELETE" }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-users"] }) });
  const deleteMovie = useMutation({ mutationFn: (id: number) => apiFetch(`/admin/movies/${id}`, { method: "DELETE" }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-movies"] }) });
  const deleteGame = useMutation({ mutationFn: (id: number) => apiFetch(`/admin/games/${id}`, { method: "DELETE" }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-games"] }) });
  const deleteCourse = useMutation({ mutationFn: (id: number) => apiFetch(`/admin/courses/${id}`, { method: "DELETE" }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-courses"] }) });
  const deletePost = useMutation({ mutationFn: (id: number) => apiFetch(`/admin/posts/${id}`, { method: "DELETE" }), onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-posts"] }) });

  const tabs: { id: AdminTab; label: string; icon: any }[] = [
    { id: "overview", label: "Overview", icon: BarChart3 },
    { id: "analytics", label: "Analytics", icon: TrendingUp },
    { id: "users", label: "Users", icon: Users },
    { id: "movies", label: "Movies", icon: Film },
    { id: "games", label: "Games", icon: Gamepad2 },
    { id: "courses", label: "Courses", icon: BookOpen },
    { id: "posts", label: "Posts", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border/50 bg-card/50 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">KingHub Admin</h1>
            <p className="text-xs text-muted-foreground">Management Dashboard</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Tab Nav */}
        <div className="flex gap-2 flex-wrap mb-6">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-500/30"
                    : "glass-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              <StatCard icon={Users} label="Total Users" value={stats?.totalUsers ?? 0} color="from-violet-600 to-purple-700" />
              <StatCard icon={FileText} label="Total Posts" value={stats?.totalPosts ?? 0} color="from-blue-600 to-cyan-600" />
              <StatCard icon={Film} label="Total Movies" value={stats?.totalMovies ?? 0} color="from-red-600 to-pink-600" />
              <StatCard icon={Gamepad2} label="Total Games" value={stats?.totalGames ?? 0} color="from-green-600 to-emerald-600" />
              <StatCard icon={BookOpen} label="Total Courses" value={stats?.totalCourses ?? 0} color="from-orange-600 to-amber-600" />
            </div>
            <div className="glass-card rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-violet-400" /> Quick Navigation</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {tabs.filter(t => t.id !== "overview").map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button key={tab.id} onClick={() => setActiveTab(tab.id)} className="flex items-center justify-between p-4 rounded-xl bg-card/50 hover:bg-card border border-border/50 hover:border-violet-500/50 transition-all group">
                      <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5 text-violet-400" />
                        <span className="font-medium">{tab.label}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-violet-400 transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Analytics */}
        {activeTab === "analytics" && analytics && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2"><Star className="w-5 h-5 text-yellow-400" /> Top Rated Movies</h3>
                <div className="space-y-3">
                  {analytics.topMovies?.map((m: any, i: number) => (
                    <div key={m.id} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-violet-600/20 text-violet-400 text-xs flex items-center justify-center font-bold">{i+1}</span>
                      <div className="flex-1 min-w-0"><p className="font-medium truncate">{m.title}</p><p className="text-xs text-muted-foreground">{m.genre}</p></div>
                      <span className="text-yellow-400 font-bold text-sm">{m.rating}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2"><Star className="w-5 h-5 text-yellow-400" /> Top Rated Games</h3>
                <div className="space-y-3">
                  {analytics.topGames?.map((g: any, i: number) => (
                    <div key={g.id} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-cyan-600/20 text-cyan-400 text-xs flex items-center justify-center font-bold">{i+1}</span>
                      <div className="flex-1 min-w-0"><p className="font-medium truncate">{g.title}</p><p className="text-xs text-muted-foreground">{g.category}</p></div>
                      <span className="text-yellow-400 font-bold text-sm">{g.rating}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-green-400" /> Most Popular Courses</h3>
                <div className="space-y-3">
                  {analytics.topCourses?.map((c: any, i: number) => (
                    <div key={c.id} className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-green-600/20 text-green-400 text-xs flex items-center justify-center font-bold">{i+1}</span>
                      <div className="flex-1 min-w-0"><p className="font-medium truncate">{c.title}</p><p className="text-xs text-muted-foreground">{c.category}</p></div>
                      <span className="text-green-400 font-bold text-sm">{(c.studentsCount/1000).toFixed(0)}K</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card rounded-2xl p-6">
                <h3 className="font-bold mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-violet-400" /> Engagement Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-card/50">
                    <Heart className="w-5 h-5 text-red-400" />
                    <div><p className="text-sm text-muted-foreground">Total Likes</p><p className="text-xl font-bold">{analytics.engagement?.totalLikes ?? 0}</p></div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-card/50">
                    <MessageCircle className="w-5 h-5 text-blue-400" />
                    <div><p className="text-sm text-muted-foreground">Total Comments</p><p className="text-xl font-bold">{analytics.engagement?.totalComments ?? 0}</p></div>
                  </div>
                </div>
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-muted-foreground mb-3">Recent Registrations</h4>
                  <div className="space-y-2">
                    {analytics.recentRegistrations?.slice(0,5).map((u: any) => (
                      <div key={u.id} className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-violet-600/20 flex items-center justify-center text-xs font-bold text-violet-400">{u.username[0].toUpperCase()}</div>
                        <div className="flex-1 min-w-0"><p className="text-sm font-medium truncate">{u.username}</p></div>
                        <span className="text-xs text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {activeTab === "users" && (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border/50 flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2"><Users className="w-5 h-5 text-violet-400" /> Manage Users ({adminUsers?.length ?? 0})</h3>
            </div>
            <div className="divide-y divide-border/30">
              {adminUsers?.map((u: any) => (
                <div key={u.id} className="p-4 flex items-center gap-4 hover:bg-card/50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-violet-600/20 flex items-center justify-center text-sm font-bold text-violet-400">{u.username[0].toUpperCase()}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{u.fullName}</p>
                    <p className="text-sm text-muted-foreground">@{u.username} · {u.email}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</span>
                  {u.id !== 1 && (
                    <button onClick={() => { if (confirm(`Delete user @${u.username}?`)) deleteUser.mutate(u.id); }} className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Movies */}
        {activeTab === "movies" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <a href="/movies" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-medium hover:opacity-90 transition-opacity">
                <Eye className="w-4 h-4" /> View All Movies
              </a>
            </div>
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="p-4 border-b border-border/50"><h3 className="font-bold flex items-center gap-2"><Film className="w-5 h-5 text-red-400" /> Movies ({adminMovies?.length ?? 0})</h3></div>
              <div className="divide-y divide-border/30">
                {adminMovies?.map((m: any) => (
                  <div key={m.id} className="p-4 flex items-center gap-4 hover:bg-card/50 transition-colors">
                    <img src={m.poster_url} alt={m.title} className="w-10 h-14 rounded object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{m.title}</p>
                      <p className="text-sm text-muted-foreground">{m.genre} · {m.release_year} · ⭐ {m.rating}</p>
                    </div>
                    <button onClick={() => { if (confirm(`Delete "${m.title}"?`)) deleteMovie.mutate(m.id); }} className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Games */}
        {activeTab === "games" && (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border/50"><h3 className="font-bold flex items-center gap-2"><Gamepad2 className="w-5 h-5 text-green-400" /> Games ({adminGames?.length ?? 0})</h3></div>
            <div className="divide-y divide-border/30">
              {adminGames?.map((g: any) => (
                <div key={g.id} className="p-4 flex items-center gap-4 hover:bg-card/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium">{g.title}</p>
                    <p className="text-sm text-muted-foreground">{g.category} · ⭐ {g.rating}</p>
                  </div>
                  <button onClick={() => { if (confirm(`Delete "${g.title}"?`)) deleteGame.mutate(g.id); }} className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Courses */}
        {activeTab === "courses" && (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border/50"><h3 className="font-bold flex items-center gap-2"><BookOpen className="w-5 h-5 text-orange-400" /> Courses ({adminCourses?.length ?? 0})</h3></div>
            <div className="divide-y divide-border/30">
              {adminCourses?.map((c: any) => (
                <div key={c.id} className="p-4 flex items-center gap-4 hover:bg-card/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{c.title}</p>
                    <p className="text-sm text-muted-foreground">{c.category} · {c.instructor} · {c.students_count?.toLocaleString()} students</p>
                  </div>
                  <button onClick={() => { if (confirm(`Delete "${c.title}"?`)) deleteCourse.mutate(c.id); }} className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Posts */}
        {activeTab === "posts" && (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border/50"><h3 className="font-bold flex items-center gap-2"><FileText className="w-5 h-5 text-blue-400" /> Posts ({adminPosts?.length ?? 0})</h3></div>
            <div className="divide-y divide-border/30">
              {adminPosts?.map((p: any) => (
                <div key={p.id} className="p-4 flex items-start gap-4 hover:bg-card/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm line-clamp-2">{p.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">{new Date(p.createdAt).toLocaleString()}</p>
                  </div>
                  <button onClick={() => { if (confirm("Delete this post?")) deletePost.mutate(p.id); }} className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
