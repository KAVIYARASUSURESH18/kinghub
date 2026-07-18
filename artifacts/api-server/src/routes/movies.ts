import { Router, type IRouter } from "express";
import { eq, ilike, desc, and } from "drizzle-orm";
import { db, moviesTable, watchlistTable, movieRatingsTable } from "@workspace/db";
import { requireAuth, optionalAuth } from "../middlewares/auth";
import { RateMovieBody } from "@workspace/api-zod";

const router: IRouter = Router();

async function formatMovie(movie: typeof moviesTable.$inferSelect, userId?: number) {
  let isInWatchlist = false;
  if (userId) {
    const [entry] = await db
      .select()
      .from(watchlistTable)
      .where(and(eq(watchlistTable.userId, userId), eq(watchlistTable.movieId, movie.id)));
    isInWatchlist = !!entry;
  }
  return {
    ...movie,
    duration: movie.duration ?? null,
    description: movie.description ?? null,
    trailerUrl: movie.trailerUrl ?? null,
    cast: movie.cast ?? null,
    language: movie.language ?? null,
    isInWatchlist,
  };
}

router.get("/movies/trending", optionalAuth, async (req, res): Promise<void> => {
  const movies = await db
    .select()
    .from(moviesTable)
    .orderBy(desc(moviesTable.rating))
    .limit(10);
  const formatted = await Promise.all(movies.map((m) => formatMovie(m, req.user?.userId)));
  res.json(formatted);
});

router.get("/movies/watchlist", requireAuth, async (req, res): Promise<void> => {
  const entries = await db
    .select({ movie: moviesTable })
    .from(watchlistTable)
    .innerJoin(moviesTable, eq(watchlistTable.movieId, moviesTable.id))
    .where(eq(watchlistTable.userId, req.user!.userId))
    .orderBy(desc(watchlistTable.createdAt));
  const formatted = await Promise.all(entries.map(({ movie }) => formatMovie(movie, req.user!.userId)));
  res.json(formatted);
});

router.get("/movies", optionalAuth, async (req, res): Promise<void> => {
  const { category } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = 20;
  const offset = (page - 1) * limit;

  let query = db.select().from(moviesTable).orderBy(desc(moviesTable.rating));
  const movies = category
    ? await db.select().from(moviesTable).where(ilike(moviesTable.genre, `%${category}%`)).orderBy(desc(moviesTable.rating)).limit(limit).offset(offset)
    : await db.select().from(moviesTable).orderBy(desc(moviesTable.rating)).limit(limit).offset(offset);

  const formatted = await Promise.all(movies.map((m) => formatMovie(m, req.user?.userId)));
  res.json(formatted);
});

router.get("/movies/:id", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [movie] = await db.select().from(moviesTable).where(eq(moviesTable.id, id));
  if (!movie) {
    res.status(404).json({ error: "Movie not found" });
    return;
  }
  res.json(await formatMovie(movie, req.user?.userId));
});

router.post("/movies/:id/watchlist", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.insert(watchlistTable).values({ userId: req.user!.userId, movieId: id }).onConflictDoNothing();
  res.json({ success: true, message: "Added to watchlist" });
});

router.delete("/movies/:id/watchlist", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(watchlistTable).where(
    and(eq(watchlistTable.userId, req.user!.userId), eq(watchlistTable.movieId, id))
  );
  res.json({ success: true, message: "Removed from watchlist" });
});

router.post("/movies/:id/rate", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = RateMovieBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db
    .insert(movieRatingsTable)
    .values({ userId: req.user!.userId, movieId: id, rating: parsed.data.rating, review: parsed.data.review })
    .onConflictDoNothing();
  res.json({ success: true, message: "Rating saved" });
});

export default router;
