import { Router, type IRouter } from "express";
import { eq, ilike, desc, and } from "drizzle-orm";
import { db, animeTable, animeWatchlistTable, animeRatingsTable } from "@workspace/db";
import { requireAuth, optionalAuth } from "../middlewares/auth";

const router: IRouter = Router();

async function formatAnime(anime: typeof animeTable.$inferSelect, userId?: number) {
  let isInWatchlist = false;
  if (userId) {
    const [entry] = await db
      .select()
      .from(animeWatchlistTable)
      .where(and(eq(animeWatchlistTable.userId, userId), eq(animeWatchlistTable.animeId, anime.id)));
    isInWatchlist = !!entry;
  }
  return { ...anime, isInWatchlist };
}

// Trending anime
router.get("/anime/trending", optionalAuth, async (req, res): Promise<void> => {
  const animes = await db.select().from(animeTable).orderBy(desc(animeTable.rating)).limit(10);
  const formatted = await Promise.all(animes.map((a) => formatAnime(a, req.user?.userId)));
  res.json(formatted);
});

// User watchlist
router.get("/anime/watchlist", requireAuth, async (req, res): Promise<void> => {
  const entries = await db
    .select({ anime: animeTable })
    .from(animeWatchlistTable)
    .innerJoin(animeTable, eq(animeWatchlistTable.animeId, animeTable.id))
    .where(eq(animeWatchlistTable.userId, req.user!.userId))
    .orderBy(desc(animeWatchlistTable.createdAt));
  const formatted = await Promise.all(entries.map(({ anime }) => formatAnime(anime, req.user!.userId)));
  res.json(formatted);
});

// List all anime with optional genre filter
router.get("/anime", optionalAuth, async (req, res): Promise<void> => {
  const { genre, type, status } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = 20;
  const offset = (page - 1) * limit;

  let animes;
  if (genre) {
    animes = await db.select().from(animeTable).where(ilike(animeTable.genre, `%${genre}%`)).orderBy(desc(animeTable.rating)).limit(limit).offset(offset);
  } else if (type) {
    animes = await db.select().from(animeTable).where(eq(animeTable.type, String(type))).orderBy(desc(animeTable.rating)).limit(limit).offset(offset);
  } else if (status) {
    animes = await db.select().from(animeTable).where(eq(animeTable.status, String(status))).orderBy(desc(animeTable.rating)).limit(limit).offset(offset);
  } else {
    animes = await db.select().from(animeTable).orderBy(desc(animeTable.rating)).limit(limit).offset(offset);
  }

  const formatted = await Promise.all(animes.map((a) => formatAnime(a, req.user?.userId)));
  res.json(formatted);
});

// Get single anime
router.get("/anime/:id", optionalAuth, async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const [anime] = await db.select().from(animeTable).where(eq(animeTable.id, id));
  if (!anime) { res.status(404).json({ message: "Anime not found" }); return; }
  res.json(await formatAnime(anime, req.user?.userId));
});

// Add to watchlist
router.post("/anime/:id/watchlist", requireAuth, async (req, res): Promise<void> => {
  const animeId = Number(req.params.id);
  const userId = req.user!.userId;
  const [exists] = await db.select().from(animeWatchlistTable).where(and(eq(animeWatchlistTable.userId, userId), eq(animeWatchlistTable.animeId, animeId)));
  if (exists) { res.status(409).json({ message: "Already in watchlist" }); return; }
  await db.insert(animeWatchlistTable).values({ userId, animeId });
  res.status(201).json({ message: "Added to watchlist" });
});

// Remove from watchlist
router.delete("/anime/:id/watchlist", requireAuth, async (req, res): Promise<void> => {
  const animeId = Number(req.params.id);
  await db.delete(animeWatchlistTable).where(and(eq(animeWatchlistTable.userId, req.user!.userId), eq(animeWatchlistTable.animeId, animeId)));
  res.json({ message: "Removed from watchlist" });
});

// Rate anime
router.post("/anime/:id/rate", requireAuth, async (req, res): Promise<void> => {
  const animeId = Number(req.params.id);
  const { rating } = req.body as { rating: number };
  if (!rating || rating < 1 || rating > 10) { res.status(400).json({ message: "Rating must be 1–10" }); return; }
  const userId = req.user!.userId;
  await db.delete(animeRatingsTable).where(and(eq(animeRatingsTable.userId, userId), eq(animeRatingsTable.animeId, animeId)));
  await db.insert(animeRatingsTable).values({ userId, animeId, rating });
  res.json({ message: "Rating saved" });
});

export default router;
