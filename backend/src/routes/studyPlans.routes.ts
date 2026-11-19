import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "nexus-super-secret-key-change-in-prod";

async function getOptionalUser(req: Request) {
  const authHeader = req.headers.authorization;
  let userEmail: string | null = null;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.email) userEmail = decoded.email;
    } catch {
      // ignore
    }
  } else if (req.headers["x-user-email"]) {
    userEmail = String(req.headers["x-user-email"]);
  } else if (req.query.email) {
    userEmail = String(req.query.email);
  }

  if (!userEmail) return null;
  return prisma.user.findUnique({
    where: { email: userEmail },
    select: { id: true, email: true, username: true, role: true },
  });
}

// GET /api/study-plans - List published study plans
router.get("/", async (req: Request, res: Response) => {
  try {
    const { goal, level, tag, search, status } = req.query;
    const user = await getOptionalUser(req);

    const where: any = {
      status: "PUBLISHED",
    };

    if (goal && goal !== "ALL") {
      where.goal = String(goal);
    }
    if (level && level !== "ALL") {
      where.level = String(level);
    }
    if (search) {
      const q = String(search).trim();
      where.OR = [
        { title: { contains: q } },
        { shortDesc: { contains: q } },
      ];
    }
    if (tag && tag !== "ALL") {
      where.tags = {
        some: {
          tag: {
            name: String(tag),
          },
        },
      };
    }

    const plans = await prisma.studyPlan.findMany({
      where,
      orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      include: {
        tags: {
          include: { tag: true },
        },
        stages: {
          select: {
            id: true,
            items: {
              select: { id: true, type: true, problemSlug: true },
            },
          },
        },
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
    });

    // If user is logged in, attach their enrollment details
    let userEnrollments: Record<string, any> = {};
    if (user) {
      const enrollments = await prisma.studyPlanEnrollment.findMany({
        where: { userId: user.id },
        include: {
          progresses: {
            select: { itemId: true, status: true },
          },
        },
      });
      for (const e of enrollments) {
        userEnrollments[e.planId] = e;
      }
    }

    const mapped = plans.map((plan) => {
      const totalItems = plan.stages.reduce((acc, s) => acc + s.items.length, 0);
      const enrollment = userEnrollments[plan.id];
      let completedItems = 0;
      let progressPercent = 0;

      if (enrollment) {
        completedItems = enrollment.progresses.filter((p: any) => p.status === "DONE").length;
        progressPercent = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
      }

      return {
        id: plan.id,
        slug: plan.slug,
        title: plan.title,
        shortDesc: plan.shortDesc,
        goal: plan.goal,
        level: plan.level,
        estimatedHours: plan.estimatedHours,
        coverIcon: plan.coverIcon,
        version: plan.version,
        stagesCount: plan.stages.length,
        itemsCount: totalItems,
        learnerCount: plan._count.enrollments,
        tags: plan.tags.map((t) => t.tag.name),
        isEnrolled: !!enrollment,
        enrollmentStatus: enrollment?.status || null,
        isPrimary: enrollment?.isPrimary || false,
        completedItems,
        progressPercent,
      };
    });

    return res.json(mapped);
  } catch (error) {
    console.error("Error listing study plans:", error);
    return res.status(500).json({ error: "Failed to list study plans" });
  }
});

// GET /api/study-plans/user/my-plans - Get user's enrolled plans
router.get("/user/my-plans", async (req: Request, res: Response) => {
  try {
    const user = await getOptionalUser(req);
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const enrollments = await prisma.studyPlanEnrollment.findMany({
      where: { userId: user.id },
      include: {
        plan: {
          include: {
            tags: { include: { tag: true } },
            stages: {
              orderBy: { order: "asc" },
              include: {
                items: {
                  orderBy: { order: "asc" },
                },
              },
            },
          },
        },
        progresses: true,
      },
      orderBy: [{ isPrimary: "desc" }, { lastAccessedAt: "desc" }],
    });

    const result = enrollments.map((enr) => {
      const allItems = enr.plan.stages.flatMap((s) => s.items);
      const doneIds = new Set(enr.progresses.filter((p) => p.status === "DONE").map((p) => p.itemId));
      const nextItem = allItems.find((item) => !doneIds.has(item.id)) || allItems[allItems.length - 1] || null;

      const progressPercent = allItems.length > 0 ? Math.round((doneIds.size / allItems.length) * 100) : 0;

      return {
        enrollmentId: enr.id,
        status: enr.status,
        isPrimary: enr.isPrimary,
        weeklyGoal: enr.weeklyGoal,
        progressPercent,
        completedItems: doneIds.size,
        totalItems: allItems.length,
        plan: {
          id: enr.plan.id,
          slug: enr.plan.slug,
          title: enr.plan.title,
          shortDesc: enr.plan.shortDesc,
          level: enr.plan.level,
          coverIcon: enr.plan.coverIcon,
          tags: enr.plan.tags.map((t) => t.tag.name),
        },
        nextItem: nextItem
          ? {
              id: nextItem.id,
              title: nextItem.title,
              type: nextItem.type,
              problemSlug: nextItem.problemSlug,
              estimatedMins: nextItem.estimatedMins,
            }
          : null,
      };
    });

    return res.json(result);
  } catch (error) {
    console.error("Error fetching user's study plans:", error);
    return res.status(500).json({ error: "Failed to fetch user study plans" });
  }
});

// GET /api/study-plans/:slug - Detailed roadmap view
router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const user = await getOptionalUser(req);

    const plan = await prisma.studyPlan.findUnique({
      where: { slug },
      include: {
        tags: { include: { tag: true } },
        stages: {
          orderBy: { order: "asc" },
          include: {
            items: {
              orderBy: { order: "asc" },
            },
          },
        },
        communityLinks: {
          include: {
            community: {
              select: { id: true, name: true, slug: true, icon: true },
            },
          },
        },
        badges: true,
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({ error: "Study plan not found" });
    }

    let enrollment: any = null;
    let progressMap: Record<string, { status: string; score?: number; notes?: string }> = {};

    if (user) {
      enrollment = await prisma.studyPlanEnrollment.findUnique({
        where: {
          userId_planId: {
            userId: user.id,
            planId: plan.id,
          },
        },
        include: {
          progresses: true,
        },
      });

      if (enrollment) {
        for (const p of enrollment.progresses) {
          progressMap[p.itemId] = {
            status: p.status,
            score: p.score ?? undefined,
            notes: p.notes ?? undefined,
          };
        }
      }
    }

    const allItems = plan.stages.flatMap((s) => s.items);
    const completedCount = Object.values(progressMap).filter((p) => p.status === "DONE").length;
    const progressPercent = allItems.length > 0 ? Math.round((completedCount / allItems.length) * 100) : 0;

    return res.json({
      ...plan,
      tags: plan.tags.map((t) => t.tag.name),
      learnerCount: plan._count.enrollments,
      isEnrolled: !!enrollment,
      enrollment: enrollment
        ? {
            id: enrollment.id,
            status: enrollment.status,
            isPrimary: enrollment.isPrimary,
            weeklyGoal: enrollment.weeklyGoal,
            startedAt: enrollment.startedAt,
            completedAt: enrollment.completedAt,
            progressPercent,
            completedCount,
            totalItems: allItems.length,
          }
        : null,
      progressMap,
    });
  } catch (error) {
    console.error("Error fetching study plan details:", error);
    return res.status(500).json({ error: "Failed to fetch study plan" });
  }
});

// POST /api/study-plans/:slug/enroll - Enroll in plan
router.post("/:slug/enroll", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const { weeklyGoal = 5, isPrimary = true } = req.body;
    const user = await getOptionalUser(req);

    if (!user) {
      return res.status(401).json({ error: "Authentication required to enroll in a study plan" });
    }

    const plan = await prisma.studyPlan.findUnique({
      where: { slug },
      include: {
        stages: {
          include: { items: true },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({ error: "Study plan not found" });
    }

    // If setting as primary, demote existing primary enrollments
    if (isPrimary) {
      await prisma.studyPlanEnrollment.updateMany({
        where: { userId: user.id, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    const enrollment = await prisma.studyPlanEnrollment.upsert({
      where: {
        userId_planId: {
          userId: user.id,
          planId: plan.id,
        },
      },
      update: {
        status: "ACTIVE",
        isPrimary: Boolean(isPrimary),
        weeklyGoal: Number(weeklyGoal),
        lastAccessedAt: new Date(),
      },
      create: {
        userId: user.id,
        planId: plan.id,
        status: "ACTIVE",
        isPrimary: Boolean(isPrimary),
        weeklyGoal: Number(weeklyGoal),
      },
    });

    return res.json({ success: true, enrollment });
  } catch (error) {
    console.error("Error enrolling in study plan:", error);
    return res.status(500).json({ error: "Failed to enroll in study plan" });
  }
});

// GET /api/study-plans/:slug/items/:itemId - Learning studio item view
router.get("/:slug/items/:itemId", async (req: Request, res: Response) => {
  try {
    const { slug, itemId } = req.params;
    const user = await getOptionalUser(req);

    const plan = await prisma.studyPlan.findUnique({
      where: { slug },
      include: {
        stages: {
          orderBy: { order: "asc" },
          include: {
            items: {
              orderBy: { order: "asc" },
            },
          },
        },
        communityLinks: {
          include: {
            community: {
              select: { id: true, name: true, slug: true, icon: true },
            },
          },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({ error: "Study plan not found" });
    }

    const allItems: any[] = [];
    let currentItem: any = null;
    let currentStage: any = null;

    for (const stage of plan.stages) {
      for (const item of stage.items) {
        allItems.push({
          ...item,
          stageId: stage.id,
          stageTitle: stage.title,
        });
        if (item.id === itemId) {
          currentItem = item;
          currentStage = stage;
        }
      }
    }

    if (!currentItem) {
      return res.status(404).json({ error: "Study plan item not found" });
    }

    const currentIndex = allItems.findIndex((it) => it.id === itemId);
    const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
    const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

    let progress: any = null;
    let isEnrolled = false;
    let problemDetails: any = null;

    if (user) {
      const enrollment = await prisma.studyPlanEnrollment.findUnique({
        where: {
          userId_planId: {
            userId: user.id,
            planId: plan.id,
          },
        },
        include: {
          progresses: {
            where: { itemId },
          },
        },
      });

      if (enrollment) {
        isEnrolled = true;
        progress = enrollment.progresses[0] || null;
      }
    }

    // If item is a PROBLEM, fetch basic problem metadata
    if (currentItem.type === "PROBLEM" && currentItem.problemSlug) {
      const dbProblem = await prisma.problem.findUnique({
        where: { slug: currentItem.problemSlug },
        select: {
          id: true,
          slug: true,
          title: true,
          difficulty: true,
          description: true,
          category: true,
        },
      });
      if (dbProblem) {
        let isSolved = false;
        if (user) {
          const acceptedSub = await prisma.submission.findFirst({
            where: {
              userId: user.id,
              problemId: dbProblem.id,
              status: "ACCEPTED",
            },
          });
          isSolved = !!acceptedSub;
        }
        problemDetails = {
          ...dbProblem,
          isSolved,
        };
      }
    }

    return res.json({
      plan: {
        id: plan.id,
        slug: plan.slug,
        title: plan.title,
        level: plan.level,
        community: plan.communityLinks[0]?.community || null,
      },
      stage: {
        id: currentStage.id,
        title: currentStage.title,
        order: currentStage.order,
      },
      item: {
        ...currentItem,
        contentJson: currentItem.contentJson,
      },
      progress: progress
        ? {
            status: progress.status,
            score: progress.score,
            notes: progress.notes,
            completedAt: progress.completedAt,
          }
        : {
            status: "NOT_STARTED",
            score: null,
            notes: "",
            completedAt: null,
          },
      isEnrolled,
      problemDetails,
      prevItem: prevItem
        ? { id: prevItem.id, title: prevItem.title, type: prevItem.type }
        : null,
      nextItem: nextItem
        ? { id: nextItem.id, title: nextItem.title, type: nextItem.type }
        : null,
      syllabus: plan.stages.map((st) => ({
        id: st.id,
        title: st.title,
        order: st.order,
        items: st.items.map((it) => ({
          id: it.id,
          title: it.title,
          type: it.type,
          estimatedMins: it.estimatedMins,
        })),
      })),
    });
  } catch (error) {
    console.error("Error fetching study plan item:", error);
    return res.status(500).json({ error: "Failed to fetch item" });
  }
});

// POST /api/study-plans/:slug/items/:itemId/progress - Update progress
router.post("/:slug/items/:itemId/progress", async (req: Request, res: Response) => {
  try {
    const { slug, itemId } = req.params;
    const { status = "DONE", notes } = req.body;
    const user = await getOptionalUser(req);

    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const plan = await prisma.studyPlan.findUnique({
      where: { slug },
      include: {
        stages: {
          include: { items: true },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({ error: "Study plan not found" });
    }

    const item = plan.stages.flatMap((s) => s.items).find((i) => i.id === itemId);
    if (!item) {
      return res.status(404).json({ error: "Item not found in plan" });
    }

    // Verify enrollment
    let enrollment = await prisma.studyPlanEnrollment.findUnique({
      where: {
        userId_planId: {
          userId: user.id,
          planId: plan.id,
        },
      },
    });

    if (!enrollment) {
      // Auto-enroll on progress update
      enrollment = await prisma.studyPlanEnrollment.create({
        data: {
          userId: user.id,
          planId: plan.id,
          status: "ACTIVE",
          weeklyGoal: 5,
        },
      });
    }

    // Strict validation: PROBLEM items cannot be marked DONE manually
    if (item.type === "PROBLEM" && status === "DONE") {
      const accepted = await prisma.submission.findFirst({
        where: {
          userId: user.id,
          problem: { slug: item.problemSlug || "" },
          status: "ACCEPTED",
        },
      });

      if (!accepted) {
        return res.status(422).json({
          error: "Problem items require a verified ACCEPTED submission in Problem Studio to complete.",
        });
      }
    }

    const completedAt = status === "DONE" ? new Date() : null;

    const progress = await prisma.itemProgress.upsert({
      where: {
        enrollmentId_itemId: {
          enrollmentId: enrollment.id,
          itemId,
        },
      },
      update: {
        status,
        completedAt,
        ...(notes !== undefined ? { notes } : {}),
      },
      create: {
        enrollmentId: enrollment.id,
        userId: user.id,
        itemId,
        status,
        completedAt,
        notes: notes || "",
      },
    });

    // Check plan completion status
    const allItems = plan.stages.flatMap((s) => s.items);
    const completedProgresses = await prisma.itemProgress.findMany({
      where: {
        enrollmentId: enrollment.id,
        status: "DONE",
      },
    });

    const isPlanCompleted = completedProgresses.length >= allItems.length;
    if (isPlanCompleted && enrollment.status !== "COMPLETED") {
      await prisma.studyPlanEnrollment.update({
        where: { id: enrollment.id },
        data: {
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });
    }

    const progressPercent = allItems.length > 0 ? Math.round((completedProgresses.length / allItems.length) * 100) : 0;

    return res.json({
      success: true,
      progress,
      progressPercent,
      isPlanCompleted,
    });
  } catch (error) {
    console.error("Error updating item progress:", error);
    return res.status(500).json({ error: "Failed to update progress" });
  }
});

// POST /api/study-plans/:slug/items/:itemId/quiz - Grade quiz submission
router.post("/:slug/items/:itemId/quiz", async (req: Request, res: Response) => {
  try {
    const { slug, itemId } = req.params;
    const { answers } = req.body; // Array of selected option indices
    const user = await getOptionalUser(req);

    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const item = await prisma.planItem.findUnique({
      where: { id: itemId },
      include: {
        stage: {
          include: { plan: true },
        },
      },
    });

    if (!item || item.type !== "QUIZ" || !item.contentJson) {
      return res.status(400).json({ error: "Valid quiz item with content is required" });
    }

    let quizData: { questions: Array<{ q: string; options: string[]; answer: number; explanation: string }> };
    try {
      quizData = JSON.parse(item.contentJson);
    } catch {
      return res.status(500).json({ error: "Malformed quiz content" });
    }

    const questions = quizData.questions || [];
    let correctCount = 0;
    const results = questions.map((q, idx) => {
      const selected = Array.isArray(answers) ? answers[idx] : undefined;
      const isCorrect = selected === q.answer;
      if (isCorrect) correctCount++;
      return {
        questionIndex: idx,
        isCorrect,
        correctAnswer: q.answer,
        explanation: q.explanation,
        selectedAnswer: selected,
      };
    });

    const scorePercent = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 100;
    const passed = scorePercent >= 70;

    // Get or create enrollment
    let enrollment = await prisma.studyPlanEnrollment.findUnique({
      where: {
        userId_planId: {
          userId: user.id,
          planId: item.stage.plan.id,
        },
      },
    });

    if (!enrollment) {
      enrollment = await prisma.studyPlanEnrollment.create({
        data: {
          userId: user.id,
          planId: item.stage.plan.id,
          status: "ACTIVE",
          weeklyGoal: 5,
        },
      });
    }

    if (passed) {
      await prisma.itemProgress.upsert({
        where: {
          enrollmentId_itemId: {
            enrollmentId: enrollment.id,
            itemId,
          },
        },
        update: {
          status: "DONE",
          score: scorePercent,
          completedAt: new Date(),
        },
        create: {
          enrollmentId: enrollment.id,
          userId: user.id,
          itemId,
          status: "DONE",
          score: scorePercent,
          completedAt: new Date(),
        },
      });
    }

    return res.json({
      passed,
      score: scorePercent,
      correctCount,
      totalQuestions: questions.length,
      results,
    });
  } catch (error) {
    console.error("Error evaluating quiz:", error);
    return res.status(500).json({ error: "Failed to evaluate quiz" });
  }
});

// PUT /api/study-plans/:slug/items/:itemId/notes - Save private notes
router.put("/:slug/items/:itemId/notes", async (req: Request, res: Response) => {
  try {
    const { slug, itemId } = req.params;
    const { notes = "" } = req.body;
    const user = await getOptionalUser(req);

    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }

    const item = await prisma.planItem.findUnique({
      where: { id: itemId },
      include: { stage: { include: { plan: true } } },
    });

    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }

    let enrollment = await prisma.studyPlanEnrollment.findUnique({
      where: {
        userId_planId: {
          userId: user.id,
          planId: item.stage.plan.id,
        },
      },
    });

    if (!enrollment) {
      enrollment = await prisma.studyPlanEnrollment.create({
        data: {
          userId: user.id,
          planId: item.stage.plan.id,
          status: "ACTIVE",
          weeklyGoal: 5,
        },
      });
    }

    const progress = await prisma.itemProgress.upsert({
      where: {
        enrollmentId_itemId: {
          enrollmentId: enrollment.id,
          itemId,
        },
      },
      update: {
        notes,
      },
      create: {
        enrollmentId: enrollment.id,
        userId: user.id,
        itemId,
        status: "IN_PROGRESS",
        notes,
      },
    });

    return res.json({ success: true, notes: progress.notes });
  } catch (error) {
    console.error("Error saving notes:", error);
    return res.status(500).json({ error: "Failed to save notes" });
  }
});

// POST /api/study-plans/:slug/pause - Pause plan enrollment
router.post("/:slug/pause", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const user = await getOptionalUser(req);

    if (!user) return res.status(401).json({ error: "Authentication required" });

    const plan = await prisma.studyPlan.findUnique({ where: { slug } });
    if (!plan) return res.status(404).json({ error: "Study plan not found" });

    await prisma.studyPlanEnrollment.update({
      where: {
        userId_planId: {
          userId: user.id,
          planId: plan.id,
        },
      },
      data: { status: "PAUSED" },
    });

    return res.json({ success: true, message: "Study plan paused" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to pause plan" });
  }
});

// POST /api/study-plans/:slug/leave - Leave plan enrollment
router.post("/:slug/leave", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const user = await getOptionalUser(req);

    if (!user) return res.status(401).json({ error: "Authentication required" });

    const plan = await prisma.studyPlan.findUnique({ where: { slug } });
    if (!plan) return res.status(404).json({ error: "Study plan not found" });

    await prisma.studyPlanEnrollment.deleteMany({
      where: {
        userId: user.id,
        planId: plan.id,
      },
    });

    return res.json({ success: true, message: "Left study plan" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to leave plan" });
  }
});

export default router;
