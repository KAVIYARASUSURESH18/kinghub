import { Router, type IRouter } from "express";
import { eq, count } from "drizzle-orm";
import { db, usersTable, postsTable, followersTable } from "@workspace/db";
import { requireAuth, optionalAuth } from "../middlewares/auth";
import { UpdateUserProfileBody } from "@workspace/api-zod";

const router: IRouter = Router();

function safeUser(user: typeof usersTable.$inferSelect) {
  const { passwordHash: _, ...rest } = user;
  return { ...rest, bio: rest.bio ?? null, profilePhoto: rest.profilePhoto ?? null };
}

router.get("/users/:username", optionalAuth, async (req, res): Promise<void> => {
  const { username } = req.params;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [postsResult] = await db
    .select({ count: count() })
    .from(postsTable)
    .where(eq(postsTable.authorId, user.id));

  const [followersResult] = await db
    .select({ count: count() })
    .from(followersTable)
    .where(eq(followersTable.followingId, user.id));

  const [followingResult] = await db
    .select({ count: count() })
    .from(followersTable)
    .where(eq(followersTable.followerId, user.id));

  let isFollowing = false;
  if (req.user) {
    const [existing] = await db
      .select()
      .from(followersTable)
      .where(
        eq(followersTable.followerId, req.user.userId)
      );
    isFollowing = existing?.followingId === user.id;
  }

  res.json({
    user: safeUser(user),
    postsCount: postsResult?.count ?? 0,
    followersCount: followersResult?.count ?? 0,
    followingCount: followingResult?.count ?? 0,
    isFollowing,
  });
});

router.patch("/users/:username", requireAuth, async (req, res): Promise<void> => {
  const { username } = req.params;
  if (req.user!.username !== username) {
    res.status(403).json({ error: "Not authorized" });
    return;
  }
  const parsed = UpdateUserProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [updated] = await db
    .update(usersTable)
    .set(parsed.data)
    .where(eq(usersTable.username, username))
    .returning();
  if (!updated) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  res.json(safeUser(updated));
});

router.post("/users/:username/follow", requireAuth, async (req, res): Promise<void> => {
  const { username } = req.params;
  const [target] = await db.select().from(usersTable).where(eq(usersTable.username, username));
  if (!target) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  if (target.id === req.user!.userId) {
    res.status(400).json({ error: "Cannot follow yourself" });
    return;
  }
  await db
    .insert(followersTable)
    .values({ followerId: req.user!.userId, followingId: target.id })
    .onConflictDoNothing();
  res.json({ success: true, message: "Followed" });
});

router.delete("/users/:username/follow", requireAuth, async (req, res): Promise<void> => {
  const { username } = req.params;
  const [target] = await db.select().from(usersTable).where(eq(usersTable.username, username));
  if (!target) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  await db
    .delete(followersTable)
    .where(eq(followersTable.followerId, req.user!.userId));
  res.json({ success: true, message: "Unfollowed" });
});

router.get("/users/:username/followers", async (req, res): Promise<void> => {
  const { username } = req.params;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const rows = await db
    .select({ user: usersTable })
    .from(followersTable)
    .innerJoin(usersTable, eq(followersTable.followerId, usersTable.id))
    .where(eq(followersTable.followingId, user.id));
  res.json(rows.map((r) => safeUser(r.user)));
});

router.get("/users/:username/following", async (req, res): Promise<void> => {
  const { username } = req.params;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.username, username));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const rows = await db
    .select({ user: usersTable })
    .from(followersTable)
    .innerJoin(usersTable, eq(followersTable.followingId, usersTable.id))
    .where(eq(followersTable.followerId, user.id));
  res.json(rows.map((r) => safeUser(r.user)));
});

export default router;
