import { Router, type IRouter } from "express";
import { eq, ilike, desc, and } from "drizzle-orm";
import { db, gamesTable, gameWishlistTable } from "@workspace/db";
import { requireAuth, optionalAuth } from "../middlewares/auth";

const router: IRouter = Router();

async function formatGame(game: typeof gamesTable.$inferSelect, userId?: number) {
  let isInWishlist = false;
  if (userId) {
    const [entry] = await db
      .select()
      .from(gameWishlistTable)
      .where(and(eq(gameWishlistTable.userId, userId), eq(gameWishlistTable.gameId, game.id)));
    isInWishlist = !!entry;
  }
  return {
    ...game,
    description: game.description ?? null,
    screenshots: game.screenshots ?? null,
    releaseYear: game.releaseYear ?? null,
    developer: game.developer ?? null,
    downloadUrl: game.downloadUrl ?? null,
    isInWishlist,
  };
}

router.get("/games/trending", optionalAuth, async (req, res): Promise<void> => {
  const games = await db.select().from(gamesTable).orderBy(desc(gamesTable.rating)).limit(10);
  const formatted = await Promise.all(games.map((g) => formatGame(g, req.user?.userId)));
  res.json(formatted);
});

router.get("/games/wishlist", requireAuth, async (req, res): Promise<void> => {
  const entries = await db
    .select({ game: gamesTable })
    .from(gameWishlistTable)
    .innerJoin(gamesTable, eq(gameWishlistTable.gameId, gamesTable.id))
    .where(eq(gameWishlistTable.userId, req.user!.userId))
    .orderBy(desc(gameWishlistTable.createdAt));
  const formatted = await Promise.all(entries.map(({ game }) => formatGame(game, req.user!.userId)));
  res.json(formatted);
});

router.get("/games", optionalAuth, async (req, res): Promise<void> => {
  const { category } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = 20;
  const offset = (page - 1) * limit;

  const games = category
    ? await db.select().from(gamesTable).where(ilike(gamesTable.category, `%${category}%`)).orderBy(desc(gamesTable.rating)).limit(limit).offset(offset)
    : await db.select().from(gamesTable).orderBy(desc(gamesTable.rating)).limit(limit).offset(offset);

  const formatted = await Promise.all(games.map((g) => formatGame(g, req.user?.userId)));
  res.json(formatted);
});

router.get("/games/:id", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [game] = await db.select().from(gamesTable).where(eq(gamesTable.id, id));
  if (!game) {
    res.status(404).json({ error: "Game not found" });
    return;
  }
  res.json(await formatGame(game, req.user?.userId));
});

router.post("/games/:id/wishlist", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.insert(gameWishlistTable).values({ userId: req.user!.userId, gameId: id }).onConflictDoNothing();
  res.json({ success: true, message: "Added to wishlist" });
});

router.delete("/games/:id/wishlist", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(gameWishlistTable).where(
    and(eq(gameWishlistTable.userId, req.user!.userId), eq(gameWishlistTable.gameId, id))
  );
  res.json({ success: true, message: "Removed from wishlist" });
});

export default router;
