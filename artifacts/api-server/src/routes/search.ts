import { Router, type IRouter } from "express";
import { ilike, or } from "drizzle-orm";
import { db, moviesTable, gamesTable, coursesTable, usersTable, postsTable, animeTable, newsTable } from "@workspace/db";
import { optionalAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/search", optionalAuth, async (req, res): Promise<void> => {
  const q = String(req.query.q || "");
  const type = String(req.query.type || "all");

  if (!q.trim()) {
    res.json({ movies: [], anime: [], games: [], courses: [], users: [], posts: [], news: [] });
    return;
  }

  const pattern = `%${q}%`;
  const result: Record<string, unknown[]> = {
    movies: [],
    anime: [],
    games: [],
    courses: [],
    users: [],
    posts: [],
    news: [],
  };

  const searches: Promise<void>[] = [];

  if (type === "all" || type === "movies") {
    searches.push(
      db.select().from(moviesTable)
        .where(or(ilike(moviesTable.title, pattern), ilike(moviesTable.genre, pattern)))
        .limit(10)
        .then((rows) => { result.movies = rows.map((m) => ({ ...m, isInWatchlist: false })); })
    );
  }

  if (type === "all" || type === "anime") {
    searches.push(
      db.select().from(animeTable)
        .where(or(ilike(animeTable.title, pattern), ilike(animeTable.genre, pattern)))
        .limit(10)
        .then((rows) => { result.anime = rows.map((a) => ({ ...a, isInWatchlist: false })); })
    );
  }

  if (type === "all" || type === "games") {
    searches.push(
      db.select().from(gamesTable)
        .where(or(ilike(gamesTable.title, pattern), ilike(gamesTable.category, pattern)))
        .limit(10)
        .then((rows) => { result.games = rows.map((g) => ({ ...g, isInWishlist: false })); })
    );
  }

  if (type === "all" || type === "courses") {
    searches.push(
      db.select().from(coursesTable)
        .where(or(ilike(coursesTable.title, pattern), ilike(coursesTable.category, pattern)))
        .limit(10)
        .then((rows) => { result.courses = rows; })
    );
  }

  if (type === "all" || type === "users") {
    searches.push(
      db.select().from(usersTable)
        .where(or(ilike(usersTable.username, pattern), ilike(usersTable.fullName, pattern)))
        .limit(10)
        .then((rows) => { result.users = rows.map(({ passwordHash: _, ...u }) => u); })
    );
  }

  if (type === "all" || type === "posts") {
    searches.push(
      db.select().from(postsTable)
        .where(ilike(postsTable.content, pattern))
        .limit(10)
        .then((rows) => {
          result.posts = rows.map((p) => ({
            id: p.id, content: p.content, imageUrl: p.imageUrl ?? null, videoUrl: p.videoUrl ?? null,
            author: null, likesCount: 0, commentsCount: 0, isLiked: false, createdAt: p.createdAt.toISOString(),
          }));
        })
    );
  }

  if (type === "all" || type === "news") {
    searches.push(
      db.select().from(newsTable)
        .where(or(ilike(newsTable.title, pattern), ilike(newsTable.summary, pattern), ilike(newsTable.category, pattern)))
        .limit(10)
        .then((rows) => { result.news = rows; })
    );
  }

  await Promise.all(searches);
  res.json(result);
});

export default router;
