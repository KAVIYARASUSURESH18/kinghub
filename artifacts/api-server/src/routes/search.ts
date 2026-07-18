import { Router, type IRouter } from "express";
import { ilike, or } from "drizzle-orm";
import { db, moviesTable, gamesTable, coursesTable, usersTable, postsTable } from "@workspace/db";
import { optionalAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/search", optionalAuth, async (req, res): Promise<void> => {
  const q = String(req.query.q || "");
  const type = String(req.query.type || "all");

  if (!q.trim()) {
    res.json({ movies: [], games: [], courses: [], users: [], posts: [] });
    return;
  }

  const pattern = `%${q}%`;
  const result: Record<string, unknown[]> = {
    movies: [],
    games: [],
    courses: [],
    users: [],
    posts: [],
  };

  if (type === "all" || type === "movies") {
    result.movies = (await db
      .select()
      .from(moviesTable)
      .where(or(ilike(moviesTable.title, pattern), ilike(moviesTable.genre, pattern)))
      .limit(10)
    ).map((m) => ({ ...m, isInWatchlist: false, duration: m.duration ?? null, description: m.description ?? null, trailerUrl: m.trailerUrl ?? null, cast: m.cast ?? null, language: m.language ?? null }));
  }

  if (type === "all" || type === "games") {
    result.games = (await db
      .select()
      .from(gamesTable)
      .where(or(ilike(gamesTable.title, pattern), ilike(gamesTable.category, pattern)))
      .limit(10)
    ).map((g) => ({ ...g, isInWishlist: false, description: g.description ?? null, screenshots: g.screenshots ?? null, releaseYear: g.releaseYear ?? null, developer: g.developer ?? null, downloadUrl: g.downloadUrl ?? null }));
  }

  if (type === "all" || type === "courses") {
    result.courses = (await db
      .select()
      .from(coursesTable)
      .where(or(ilike(coursesTable.title, pattern), ilike(coursesTable.category, pattern)))
      .limit(10)
    ).map((c) => ({ ...c, description: c.description ?? null }));
  }

  if (type === "all" || type === "users") {
    const users = await db
      .select()
      .from(usersTable)
      .where(or(ilike(usersTable.username, pattern), ilike(usersTable.fullName, pattern)))
      .limit(10);
    result.users = users.map(({ passwordHash: _, ...u }) => ({ ...u, bio: u.bio ?? null, profilePhoto: u.profilePhoto ?? null }));
  }

  if (type === "all" || type === "posts") {
    const posts = await db
      .select()
      .from(postsTable)
      .where(ilike(postsTable.content, pattern))
      .limit(10);
    result.posts = posts.map((p) => ({
      id: p.id,
      content: p.content,
      imageUrl: p.imageUrl ?? null,
      videoUrl: p.videoUrl ?? null,
      author: null,
      likesCount: 0,
      commentsCount: 0,
      isLiked: false,
      createdAt: p.createdAt.toISOString(),
    }));
  }

  res.json(result);
});

export default router;
