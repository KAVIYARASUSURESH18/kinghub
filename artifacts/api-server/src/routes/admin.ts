import { Router, type IRouter } from "express";
import { eq, desc, count, gte, sql } from "drizzle-orm";
import { db, usersTable, postsTable, moviesTable, gamesTable, coursesTable, likesTable, commentsTable, enrollmentsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";
import { type Request, type Response, type NextFunction } from "express";

const router: IRouter = Router();

// Simple admin check — first registered user (id=1) is admin, or username=admin
function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || (req.user.userId !== 1 && req.user.username !== "admin")) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
}

// ── Stats ────────────────────────────────────────────────────────────────────
router.get("/admin/stats", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const [
    usersResult,
    postsResult,
    moviesResult,
    gamesResult,
    coursesResult,
  ] = await Promise.all([
    db.select({ count: count() }).from(usersTable),
    db.select({ count: count() }).from(postsTable),
    db.select({ count: count() }).from(moviesTable),
    db.select({ count: count() }).from(gamesTable),
    db.select({ count: count() }).from(coursesTable),
  ]);

  res.json({
    totalUsers: usersResult[0]?.count ?? 0,
    totalPosts: postsResult[0]?.count ?? 0,
    totalMovies: moviesResult[0]?.count ?? 0,
    totalGames: gamesResult[0]?.count ?? 0,
    totalCourses: coursesResult[0]?.count ?? 0,
  });
});

// ── Analytics ────────────────────────────────────────────────────────────────
router.get("/admin/analytics", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const [topMovies, topGames, topCourses, recentUsers, postEngagement] = await Promise.all([
    db.select().from(moviesTable).orderBy(desc(moviesTable.rating)).limit(5),
    db.select().from(gamesTable).orderBy(desc(gamesTable.rating)).limit(5),
    db.select().from(coursesTable).orderBy(desc(coursesTable.studentsCount)).limit(5),
    db.select().from(usersTable).orderBy(desc(usersTable.createdAt)).limit(10),
    db.select({ count: count() }).from(likesTable),
  ]);

  const [commentsCount] = await db.select({ count: count() }).from(commentsTable);

  res.json({
    topMovies: topMovies.map((m) => ({ id: m.id, title: m.title, rating: m.rating, genre: m.genre })),
    topGames: topGames.map((g) => ({ id: g.id, title: g.title, rating: g.rating, category: g.category })),
    topCourses: topCourses.map((c) => ({ id: c.id, title: c.title, studentsCount: c.studentsCount, category: c.category })),
    recentRegistrations: recentUsers.map((u) => ({
      id: u.id,
      username: u.username,
      fullName: u.fullName,
      email: u.email,
      createdAt: u.createdAt.toISOString(),
    })),
    engagement: {
      totalLikes: postEngagement[0]?.count ?? 0,
      totalComments: commentsCount?.count ?? 0,
    },
  });
});

// ── User Management ──────────────────────────────────────────────────────────
router.get("/admin/users", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const users = await db.select().from(usersTable).orderBy(desc(usersTable.createdAt));
  res.json(users.map(({ passwordHash: _, ...u }) => ({
    ...u,
    bio: u.bio ?? null,
    profilePhoto: u.profilePhoto ?? null,
    createdAt: u.createdAt.toISOString(),
  })));
});

router.delete("/admin/users/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ success: true, message: "User deleted" });
});

// ── Movie Management ─────────────────────────────────────────────────────────
router.get("/admin/movies", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const movies = await db.select().from(moviesTable).orderBy(desc(moviesTable.createdAt));
  res.json(movies);
});

router.post("/admin/movies", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, genre, rating, duration, releaseYear, posterUrl, description, trailerUrl, cast, language } = req.body;
  if (!title || !genre || !releaseYear || !posterUrl) {
    res.status(400).json({ error: "Required fields: title, genre, releaseYear, posterUrl" });
    return;
  }
  const [movie] = await db
    .insert(moviesTable)
    .values({ title, genre, rating: rating || 0, duration, releaseYear, posterUrl, description, trailerUrl, cast, language })
    .returning();
  res.status(201).json(movie);
});

router.patch("/admin/movies/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { title, genre, rating, duration, releaseYear, posterUrl, description, trailerUrl, cast, language } = req.body;
  const [movie] = await db
    .update(moviesTable)
    .set({ title, genre, rating, duration, releaseYear, posterUrl, description, trailerUrl, cast, language })
    .where(eq(moviesTable.id, id))
    .returning();
  if (!movie) {
    res.status(404).json({ error: "Movie not found" });
    return;
  }
  res.json(movie);
});

router.delete("/admin/movies/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(moviesTable).where(eq(moviesTable.id, id));
  res.json({ success: true, message: "Movie deleted" });
});

// ── Game Management ──────────────────────────────────────────────────────────
router.get("/admin/games", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const games = await db.select().from(gamesTable).orderBy(desc(gamesTable.createdAt));
  res.json(games);
});

router.post("/admin/games", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, category, rating, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl } = req.body;
  if (!title || !category || !bannerUrl) {
    res.status(400).json({ error: "Required fields: title, category, bannerUrl" });
    return;
  }
  const [game] = await db
    .insert(gamesTable)
    .values({ title, category, rating: rating || 0, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl })
    .returning();
  res.status(201).json(game);
});

router.patch("/admin/games/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { title, category, rating, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl } = req.body;
  const [game] = await db
    .update(gamesTable)
    .set({ title, category, rating, description, bannerUrl, screenshots, releaseYear, developer, downloadUrl })
    .where(eq(gamesTable.id, id))
    .returning();
  if (!game) {
    res.status(404).json({ error: "Game not found" });
    return;
  }
  res.json(game);
});

router.delete("/admin/games/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(gamesTable).where(eq(gamesTable.id, id));
  res.json({ success: true, message: "Game deleted" });
});

// ── Course Management ────────────────────────────────────────────────────────
router.get("/admin/courses", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const courses = await db.select().from(coursesTable).orderBy(desc(coursesTable.createdAt));
  res.json(courses);
});

router.post("/admin/courses", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const { title, category, instructor, duration, lessonsCount, imageUrl, description, rating } = req.body;
  if (!title || !category || !instructor || !duration || !imageUrl) {
    res.status(400).json({ error: "Required fields: title, category, instructor, duration, imageUrl" });
    return;
  }
  const [course] = await db
    .insert(coursesTable)
    .values({ title, category, instructor, duration, lessonsCount: lessonsCount || 0, imageUrl, description, rating: rating || 0 })
    .returning();
  res.status(201).json(course);
});

router.patch("/admin/courses/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { title, category, instructor, duration, lessonsCount, imageUrl, description, rating } = req.body;
  const [course] = await db
    .update(coursesTable)
    .set({ title, category, instructor, duration, lessonsCount, imageUrl, description, rating })
    .where(eq(coursesTable.id, id))
    .returning();
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(course);
});

router.delete("/admin/courses/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(coursesTable).where(eq(coursesTable.id, id));
  res.json({ success: true, message: "Course deleted" });
});

// ── Post Management ───────────────────────────────────────────────────────────
router.get("/admin/posts", requireAuth, requireAdmin, async (_req, res): Promise<void> => {
  const posts = await db.select().from(postsTable).orderBy(desc(postsTable.createdAt)).limit(50);
  res.json(posts.map((p) => ({
    ...p,
    imageUrl: p.imageUrl ?? null,
    videoUrl: p.videoUrl ?? null,
    createdAt: p.createdAt.toISOString(),
  })));
});

router.delete("/admin/posts/:id", requireAuth, requireAdmin, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(postsTable).where(eq(postsTable.id, id));
  res.json({ success: true, message: "Post deleted" });
});

export default router;
