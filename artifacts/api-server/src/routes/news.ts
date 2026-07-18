import { Router, type IRouter } from "express";
import { eq, desc, ilike, or } from "drizzle-orm";
import { db, newsTable } from "@workspace/db";

const router: IRouter = Router();

// Get all news with optional category filter
router.get("/news", async (req, res): Promise<void> => {
  const { category } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = 20;
  const offset = (page - 1) * limit;

  const news = category && category !== "all"
    ? await db.select().from(newsTable).where(eq(newsTable.category, String(category))).orderBy(desc(newsTable.createdAt)).limit(limit).offset(offset)
    : await db.select().from(newsTable).orderBy(desc(newsTable.createdAt)).limit(limit).offset(offset);

  res.json(news);
});

// Get featured news
router.get("/news/featured", async (req, res): Promise<void> => {
  const news = await db.select().from(newsTable).where(eq(newsTable.isFeatured, true)).orderBy(desc(newsTable.createdAt)).limit(5);
  res.json(news);
});

// Get single news article
router.get("/news/:id", async (req, res): Promise<void> => {
  const id = Number(req.params.id);
  const [article] = await db.select().from(newsTable).where(eq(newsTable.id, id));
  if (!article) { res.status(404).json({ message: "News article not found" }); return; }
  res.json(article);
});

export default router;
