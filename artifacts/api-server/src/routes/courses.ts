import { Router, type IRouter } from "express";
import { eq, ilike, desc, and } from "drizzle-orm";
import { db, coursesTable, enrollmentsTable } from "@workspace/db";
import { requireAuth, optionalAuth } from "../middlewares/auth";
import { UpdateCourseProgressBody } from "@workspace/api-zod";

const router: IRouter = Router();

function formatCourse(course: typeof coursesTable.$inferSelect) {
  return {
    ...course,
    description: course.description ?? null,
  };
}

router.get("/courses/popular", optionalAuth, async (_req, res): Promise<void> => {
  const courses = await db.select().from(coursesTable).orderBy(desc(coursesTable.studentsCount)).limit(10);
  res.json(courses.map(formatCourse));
});

router.get("/courses/enrolled", requireAuth, async (req, res): Promise<void> => {
  const entries = await db
    .select({ course: coursesTable, enrollment: enrollmentsTable })
    .from(enrollmentsTable)
    .innerJoin(coursesTable, eq(enrollmentsTable.courseId, coursesTable.id))
    .where(eq(enrollmentsTable.userId, req.user!.userId))
    .orderBy(desc(enrollmentsTable.enrolledAt));
  res.json(entries.map(({ course, enrollment }) => ({
    course: formatCourse(course),
    progress: enrollment.progress,
    enrolledAt: enrollment.enrolledAt.toISOString(),
  })));
});

router.get("/courses", optionalAuth, async (req, res): Promise<void> => {
  const { category } = req.query;
  const courses = category
    ? await db.select().from(coursesTable).where(ilike(coursesTable.category, `%${category}%`)).orderBy(desc(coursesTable.rating))
    : await db.select().from(coursesTable).orderBy(desc(coursesTable.rating));
  res.json(courses.map(formatCourse));
});

router.get("/courses/:id", optionalAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
  if (!course) {
    res.status(404).json({ error: "Course not found" });
    return;
  }
  res.json(formatCourse(course));
});

router.post("/courses/:id/enroll", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.insert(enrollmentsTable).values({ userId: req.user!.userId, courseId: id }).onConflictDoNothing();
  // bump student count
  await db
    .update(coursesTable)
    .set({ studentsCount: (await db.select().from(coursesTable).where(eq(coursesTable.id, id)))[0]?.studentsCount + 1 || 1 })
    .where(eq(coursesTable.id, id));
  res.json({ success: true, message: "Enrolled" });
});

router.patch("/courses/:id/progress", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const parsed = UpdateCourseProgressBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db
    .update(enrollmentsTable)
    .set({ progress: parsed.data.progress })
    .where(and(eq(enrollmentsTable.userId, req.user!.userId), eq(enrollmentsTable.courseId, id)));
  res.json({ success: true, message: "Progress updated" });
});

export default router;
