import { Router, type IRouter } from "express";
import { eq, desc, count, and, sql } from "drizzle-orm";
import { db, postsTable, likesTable, commentsTable, usersTable } from "@workspace/db";
import { requireAuth, optionalAuth } from "../middlewares/auth";
import { CreatePostBody, UpdatePostBody } from "@workspace/api-zod";

const router: IRouter = Router();

function safeUser(user: typeof usersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = user;
  return { ...rest, bio: rest.bio ?? null, profilePhoto: rest.profilePhoto ?? null };
}

async function formatPost(post: typeof postsTable.$inferSelect, userId?: number) {
  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, post.authorId));
  const [likesResult] = await db.select({ count: count() }).from(likesTable).where(eq(likesTable.postId, post.id));
  const [commentsResult] = await db.select({ count: count() }).from(commentsTable).where(eq(commentsTable.postId, post.id));

  let isLiked = false;
  if (userId) {
    const [like] = await db.select().from(likesTable).where(
      and(eq(likesTable.postId, post.id), eq(likesTable.userId, userId))
    );
    isLiked = !!like;
  }

  return {
    id: post.id,
    content: post.content,
    imageUrl: post.imageUrl ?? null,
    videoUrl: post.videoUrl ?? null,
    author: author ? safeUser(author) : null,
    likesCount: likesResult?.count ?? 0,
    commentsCount: commentsResult?.count ?? 0,
    isLiked,
    createdAt: post.createdAt.toISOString(),
  };
}

router.get("/posts", optionalAuth, async (req, res): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const posts = await db
    .select()
    .from(postsTable)
    .orderBy(desc(postsTable.createdAt))
    .limit(limit)
    .offset(offset);

  const formatted = await Promise.all(posts.map((p) => formatPost(p, req.user?.userId)));
  res.json(formatted);
});

router.post("/posts", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [post] = await db
    .insert(postsTable)
    .values({ ...parsed.data, authorId: req.user!.userId })
    .returning();
  const formatted = await formatPost(post, req.user!.userId);
  res.status(201).json(formatted);
});

router.get("/posts/:id", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, id));
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }
  res.json(await formatPost(post, req.user?.userId));
});

router.patch("/posts/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = UpdatePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, id));
  if (!post || post.authorId !== req.user!.userId) {
    res.status(403).json({ error: "Not authorized" });
    return;
  }
  const [updated] = await db.update(postsTable).set(parsed.data).where(eq(postsTable.id, id)).returning();
  res.json(await formatPost(updated, req.user!.userId));
});

router.delete("/posts/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [post] = await db.select().from(postsTable).where(eq(postsTable.id, id));
  if (!post || post.authorId !== req.user!.userId) {
    res.status(403).json({ error: "Not authorized" });
    return;
  }
  await db.delete(commentsTable).where(eq(commentsTable.postId, id));
  await db.delete(likesTable).where(eq(likesTable.postId, id));
  await db.delete(postsTable).where(eq(postsTable.id, id));
  res.json({ success: true, message: "Post deleted" });
});

router.post("/posts/:id/like", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.insert(likesTable).values({ postId: id, userId: req.user!.userId }).onConflictDoNothing();
  res.json({ success: true, message: "Liked" });
});

router.delete("/posts/:id/like", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(likesTable).where(
    and(eq(likesTable.postId, id), eq(likesTable.userId, req.user!.userId))
  );
  res.json({ success: true, message: "Unliked" });
});

router.get("/posts/:id/comments", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const comments = await db
    .select({ comment: commentsTable, author: usersTable })
    .from(commentsTable)
    .innerJoin(usersTable, eq(commentsTable.authorId, usersTable.id))
    .where(eq(commentsTable.postId, id))
    .orderBy(desc(commentsTable.createdAt));

  res.json(comments.map(({ comment, author }) => ({
    id: comment.id,
    content: comment.content,
    author: safeUser(author),
    createdAt: comment.createdAt.toISOString(),
  })));
});

router.post("/posts/:id/comments", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { content } = req.body;
  if (!content) {
    res.status(400).json({ error: "Content is required" });
    return;
  }
  const [comment] = await db
    .insert(commentsTable)
    .values({ postId: id, authorId: req.user!.userId, content })
    .returning();
  const [author] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.userId));
  res.status(201).json({
    id: comment.id,
    content: comment.content,
    author: author ? safeUser(author) : null,
    createdAt: comment.createdAt.toISOString(),
  });
});

router.delete("/posts/:id/comments/:commentId", requireAuth, async (req, res): Promise<void> => {
  const rawCommentId = Array.isArray(req.params.commentId) ? req.params.commentId[0] : req.params.commentId;
  const commentId = parseInt(rawCommentId, 10);
  const [comment] = await db.select().from(commentsTable).where(eq(commentsTable.id, commentId));
  if (!comment || comment.authorId !== req.user!.userId) {
    res.status(403).json({ error: "Not authorized" });
    return;
  }
  await db.delete(commentsTable).where(eq(commentsTable.id, commentId));
  res.json({ success: true, message: "Comment deleted" });
});

export default router;
