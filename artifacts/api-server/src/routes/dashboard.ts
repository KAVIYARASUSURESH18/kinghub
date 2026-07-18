import { Router, type IRouter } from "express";
import { desc, eq, count } from "drizzle-orm";
import { db, moviesTable, gamesTable, coursesTable, postsTable, usersTable, notificationsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/dashboard", requireAuth, async (req, res): Promise<void> => {
  const [trendingMovies, trendingGames, popularCourses, recentPosts, unreadNotifResult] = await Promise.all([
    db.select().from(moviesTable).orderBy(desc(moviesTable.rating)).limit(6),
    db.select().from(gamesTable).orderBy(desc(gamesTable.rating)).limit(6),
    db.select().from(coursesTable).orderBy(desc(coursesTable.studentsCount)).limit(6),
    db.select().from(postsTable).orderBy(desc(postsTable.createdAt)).limit(5),
    db.select({ count: count() }).from(notificationsTable)
      .where(eq(notificationsTable.userId, req.user!.userId)),
  ]);

  res.json({
    trendingMovies: trendingMovies.map((m) => ({
      ...m,
      duration: m.duration ?? null,
      description: m.description ?? null,
      trailerUrl: m.trailerUrl ?? null,
      cast: m.cast ?? null,
      language: m.language ?? null,
      isInWatchlist: false,
    })),
    trendingGames: trendingGames.map((g) => ({
      ...g,
      description: g.description ?? null,
      screenshots: g.screenshots ?? null,
      releaseYear: g.releaseYear ?? null,
      developer: g.developer ?? null,
      downloadUrl: g.downloadUrl ?? null,
      isInWishlist: false,
    })),
    popularCourses: popularCourses.map((c) => ({ ...c, description: c.description ?? null })),
    recentPosts: recentPosts.map((p) => ({
      id: p.id,
      content: p.content,
      imageUrl: p.imageUrl ?? null,
      videoUrl: p.videoUrl ?? null,
      author: null,
      likesCount: 0,
      commentsCount: 0,
      isLiked: false,
      createdAt: p.createdAt.toISOString(),
    })),
    unreadNotifications: unreadNotifResult[0]?.count ?? 0,
  });
});

export default router;
