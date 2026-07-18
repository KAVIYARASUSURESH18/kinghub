import { Router, type IRouter } from "express";
import { eq, desc, count } from "drizzle-orm";
import { db, usersTable, postsTable, moviesTable, gamesTable, coursesTable, likesTable, commentsTable, animeTable, newsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { type Request, type Response, type NextFunction } from "express";

const router: IRouter = Router();

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || (req.user.userId !== 1 && req.user.username !== "admin")) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}

// ── Stats ────────────────────────────────────────────────────────────────────
router.get("/admin/stats", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const [usersResult, postsResult, moviesResult, gamesResult, coursesResult, animeResult, newsResult] = await Promise.all([
    db.select({ count: count() }).from(usersTable),
    db.select({ count: count() }).from(postsTable),
    db.select({ count: count() }).from(moviesTable),
    db.select({ count: count() }).from(gamesTable),
    db.select({ count: count() }).from(coursesTable),
    db.select({ count: count() }).from(animeTable),
    db.select({ count: count() }).from(newsTable),
  ]);
  res.json({
    totalUsers: usersResult[0]?.count ?? 0,
    totalPosts: postsResult[0]?.count ?? 0,
    totalMovies: moviesResult[0]?.count ?? 0,
    totalGames: gamesResult[0]?.count ?? 0,
    totalCourses: coursesResult[0]?.count ?? 0,
    totalAnime: animeResult[0]?.count ?? 0,
    totalNews: newsResult[0]?.count ?? 0,
  });
});

// ── Analytics ────────────────────────────────────────────────────────────────
router.get("/admin/analytics", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const [topMovies, topGames, topCourses, topAnime, recentUsers, likesCount, commentsCount] = await Promise.all([
    db.select().from(moviesTable).orderBy(desc(moviesTable.rating)).limit(5),
    db.select().from(gamesTable).orderBy(desc(gamesTable.rating)).limit(5),
    db.select().from(coursesTable).orderBy(desc(coursesTable.studentsCount)).limit(5),
    db.select().from(animeTable).orderBy(desc(animeTable.rating)).limit(5),
    db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(10),
    db.select({ count: count() }).from(likesTable),
    db.select({ count: count() }).from(commentsTable),
  ]);
  res.json({
    topMovies: topMovies.map((m) => ({ id: m.id, title: m.title, rating: m.rating, genre: m.genre })),
    topGames: topGames.map((g) => ({ id: g.id, title: g.title, rating: g.rating, category: g.category })),
    topCourses: topCourses.map((c) => ({ id: c.id, title: c.title, studentsCount: c.studentsCount, category: c.category })),
    topAnime: topAnime.map((a) => ({ id: a.id, title: a.title, rating: a.rating, genre: a.genre })),
    recentRegistrations: recentUsers.map((u) => ({ id: u.id, username: u.username, fullName: u.fullName, email: u.email, createdAt: u.createdAt.toISOString() })),
    engagement: { totalLikes: likesCount[0]?.count ?? 0, totalComments: commentsCount[0]?.count ?? 0 },
  });
});

// ── User Management ──────────────────────────────────────────────────────────
router.get("/admin/users", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  res.json(users.map(({ passwordHash: _, ...u }) => ({ ...u, bio: u.bio ?? null, profilePhoto: u.profilePhoto ?? null, createdAt: u.createdAt.toISOString() })));
});
router.delete("/admin/users/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  await db.delete(usersTable).where(eq(usersTable.id, parseInt(req.params.id, 10)));
  res.json({ success: true });
});

// ── Movie Management ─────────────────────────────────────────────────────────
router.get("/admin/movies", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  res.json(await db.select().from(moviesTable).orderBy(desc(moviesTable.createdAt)));
});
router.post("/admin/movies", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, genre, rating, duration, releaseYear, posterUrl, description, trailerUrl, cast, language } = req.body;
  if (!title || !genre) { res.status(400).json({ error: "title and genre required" }); return; }
  const [movie] = await db.insert(moviesTable).values({ title, genre, rating: rating || 0, duration, releaseYear, posterUrl, description, trailerUrl, cast, language }).returning();
  res.status(201).json(movie);
});
router.patch("/admin/movies/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, genre, rating, duration, releaseYear, posterUrl, description, trailerUrl, cast, language } = req.body;
  const [movie] = await db.update(moviesTable).set({ title, genre, rating, duration, releaseYear, posterUrl, description, trailerUrl, cast, language }).where(eq(moviesTable.id, parseInt(req.params.id, 10))).returning();
  if (!movie) { res.status(404).json({ error: "Not found" }); return; }
  res.json(movie);
});
router.delete("/admin/movies/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  await db.delete(moviesTable).where(eq(moviesTable.id, parseInt(req.params.id, 10)));
  res.json({ success: true });
});

// ── Anime Management ─────────────────────────────────────────────────────────
router.get("/admin/anime", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  res.json(await db.select().from(animeTable).orderBy(desc(animeTable.createdAt)));
});
router.post("/admin/anime", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, genre, rating, episodes, status, posterUrl, bannerUrl, description, trailerUrl, studio, releaseYear, type, language } = req.body;
  if (!title || !genre) { res.status(400).json({ error: "title and genre required" }); return; }
  const [anime] = await db.insert(animeTable).values({ title, genre, rating: rating || 0, episodes, status: status || "ongoing", posterUrl, bannerUrl, description, trailerUrl, studio, releaseYear, type: type || "series", language: language || "Japanese" }).returning();
  res.status(201).json(anime);
});
router.patch("/admin/anime/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, genre, rating, episodes, status, posterUrl, bannerUrl, description, trailerUrl, studio, releaseYear, type, language } = req.body;
  const [anime] = await db.update(animeTable).set({ title, genre, rating, episodes, status, posterUrl, bannerUrl, description, trailerUrl, studio, releaseYear, type, language }).where(eq(animeTable.id, parseInt(req.params.id, 10))).returning();
  if (!anime) { res.status(404).json({ error: "Not found" }); return; }
  res.json(anime);
});
router.delete("/admin/anime/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  await db.delete(animeTable).where(eq(animeTable.id, parseInt(req.params.id, 10)));
  res.json({ success: true });
});

// ── Game Management ──────────────────────────────────────────────────────────
router.get("/admin/games", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  res.json(await db.select().from(gamesTable).orderBy(desc(gamesTable.createdAt)));
});
router.post("/admin/games", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, category, rating, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl } = req.body;
  if (!title || !category) { res.status(400).json({ error: "title and category required" }); return; }
  const [game] = await db.insert(gamesTable).values({ title, category, rating: rating || 0, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl }).returning();
  res.status(201).json(game);
});
router.patch("/admin/games/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, category, rating, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl } = req.body;
  const [game] = await db.update(gamesTable).set({ title, category, rating, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl }).where(eq(gamesTable.id, parseInt(req.params.id, 10))).returning();
  if (!game) { res.status(404).json({ error: "Not found" }); return; }
  res.json(game);
});
router.delete("/admin/games/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  await db.delete(gamesTable).where(eq(gamesTable.id, parseInt(req.params.id, 10)));
  res.json({ success: true });
});

// ── Course Management ────────────────────────────────────────────────────────
router.get("/admin/courses", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  res.json(await db.select().from(coursesTable).orderBy(desc(coursesTable.createdAt)));
});
router.post("/admin/courses", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, category, instructor, duration, lessonsCount, imageUrl, description, rating } = req.body;
  if (!title || !category || !instructor) { res.status(400).json({ error: "title, category, instructor required" }); return; }
  const [course] = await db.insert(coursesTable).values({ title, category, instructor, duration: duration || "0h", lessonsCount: lessonsCount || 0, imageUrl, description, rating: rating || 0 }).returning();
  res.status(201).json(course);
});
router.patch("/admin/courses/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, category, instructor, duration, lessonsCount, imageUrl, description, rating } = req.body;
  const [course] = await db.update(coursesTable).set({ title, category, instructor, duration, lessonsCount, imageUrl, description, rating }).where(eq(coursesTable.id, parseInt(req.params.id, 10))).returning();
  if (!course) { res.status(404).json({ error: "Not found" }); return; }
  res.json(course);
});
router.delete("/admin/courses/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  await db.delete(coursesTable).where(eq(coursesTable.id, parseInt(req.params.id, 10)));
  res.json({ success: true });
});

// ── Post Management ───────────────────────────────────────────────────────────
router.get("/admin/posts", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const posts = await db.select().from(postsTable).orderBy(desc(postsTable.createdAt)).limit(50);
  res.json(posts.map((p) => ({ ...p, imageUrl: p.imageUrl ?? null, videoUrl: p.videoUrl ?? null, createdAt: p.createdAt.toISOString() })));
});
router.delete("/admin/posts/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  await db.delete(postsTable).where(eq(postsTable.id, parseInt(req.params.id, 10)));
  res.json({ success: true });
});

// ── News Management ───────────────────────────────────────────────────────────
router.get("/admin/news", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  res.json(await db.select().from(newsTable).orderBy(desc(newsTable.createdAt)));
});
router.post("/admin/news", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, summary, content, category, imageUrl, sourceUrl, sourceName, isFeatured } = req.body;
  if (!title || !summary || !category) { res.status(400).json({ error: "title, summary, category required" }); return; }
  const [article] = await db.insert(newsTable).values({ title, summary, content, category, imageUrl, sourceUrl, sourceName, isFeatured: isFeatured || false }).returning();
  res.status(201).json(article);
});
router.patch("/admin/news/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, summary, content, category, imageUrl, sourceUrl, sourceName, isFeatured } = req.body;
  const [article] = await db.update(newsTable).set({ title, summary, content, category, imageUrl, sourceUrl, sourceName, isFeatured }).where(eq(newsTable.id, parseInt(req.params.id, 10))).returning();
  if (!article) { res.status(404).json({ error: "Not found" }); return; }
  res.json(article);
});
router.delete("/admin/news/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  await db.delete(newsTable).where(eq(newsTable.id, parseInt(req.params.id, 10)));
  res.json({ success: true });
});

export default router;
