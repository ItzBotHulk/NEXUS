import { Router, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAdmin, AuthenticatedAdminRequest } from "../middleware/admin.js";
import { StudyPlanImportSchema, StudyPlanImport } from "../schemas/studyPlanSchema.js";
import { randomUUID } from "crypto";

const router = Router();

// Apply requireAdmin to all admin study plan routes
router.use(requireAdmin);

// GET /api/admin/study-plans - List all plans (DRAFT, PUBLISHED, ARCHIVED)
router.get("/", async (_req: AuthenticatedAdminRequest, res: Response) => {
  try {
    const plans = await prisma.studyPlan.findMany({
      orderBy: [{ order: "asc" }, { updatedAt: "desc" }],
      include: {
        tags: { include: { tag: true } },
        stages: {
          select: {
            id: true,
            title: true,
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

    console.log("Admin list plans found:", plans.length);

    const result = plans.map((plan) => ({
      id: plan.id,
      slug: plan.slug,
      title: plan.title,
      shortDesc: plan.shortDesc,
      goal: plan.goal,
      level: plan.level,
      status: plan.status,
      version: plan.version,
      coverIcon: plan.coverIcon,
      estimatedHours: plan.estimatedHours,
      stagesCount: plan.stages.length,
      itemsCount: plan.stages.reduce((acc, s) => acc + s.items.length, 0),
      learnerCount: plan._count.enrollments,
      tags: plan.tags.map((t) => t.tag.name),
      updatedAt: plan.updatedAt,
    }));

    return res.json(result);
  } catch (error) {
    console.error("Admin list study plans error:", error);
    return res.status(500).json({ error: "Failed to list admin study plans" });
  }
});

// GET /api/admin/study-plans/:id - Get full plan details for editor
router.get("/:id", async (req: AuthenticatedAdminRequest, res: Response) => {
  try {
    const { id } = req.params;

    const plan = await prisma.studyPlan.findUnique({
      where: { id },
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
        badges: true,
      },
    });

    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    return res.json({
      ...plan,
      tags: plan.tags.map((t) => t.tag.name),
    });
  } catch (error) {
    console.error("Admin get study plan error:", error);
    return res.status(500).json({ error: "Failed to fetch study plan" });
  }
});

// POST /api/admin/study-plans/import - Dry-run validator and atomic importer
router.post("/import", async (req: AuthenticatedAdminRequest, res: Response) => {
  try {
    const { planData, dryRun = true } = req.body;

    if (!planData) {
      return res.status(400).json({ error: "planData is required" });
    }

    // 1. Zod Schema Validation
    const parsed = StudyPlanImportSchema.safeParse(planData);
    if (!parsed.success) {
      return res.status(422).json({
        valid: false,
        errors: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
        summary: null,
      });
    }

    const data: StudyPlanImport = parsed.data;

    // 2. Problem Reference Verification
    const problemSlugs: string[] = [];
    data.stages.forEach((stage, sIdx) => {
      stage.items.forEach((item, iIdx) => {
        if (item.type === "PROBLEM" && item.problemSlug) {
          problemSlugs.push(item.problemSlug);
        }
      });
    });

    const uniqueSlugs = [...new Set(problemSlugs)];
    const existingProblems = await prisma.problem.findMany({
      where: { slug: { in: uniqueSlugs } },
      select: { slug: true, title: true, difficulty: true },
    });
    const foundSlugSet = new Set(existingProblems.map((p) => p.slug));

    const missingSlugs = uniqueSlugs.filter((slug) => !foundSlugSet.has(slug));
    const semanticErrors: Array<{ path: string; message: string }> = [];

    if (missingSlugs.length > 0) {
      data.stages.forEach((stage, sIdx) => {
        stage.items.forEach((item, iIdx) => {
          if (item.type === "PROBLEM" && item.problemSlug && missingSlugs.includes(item.problemSlug)) {
            semanticErrors.push({
              path: `stages[${sIdx}].items[${iIdx}].problemSlug`,
              message: `Problem slug "${item.problemSlug}" does not exist in the Problem database.`,
            });
          }
        });
      });
    }

    if (semanticErrors.length > 0) {
      return res.status(422).json({
        valid: false,
        errors: semanticErrors,
        summary: null,
      });
    }

    const summary = {
      title: data.title,
      slug: data.slug,
      goal: data.goal,
      level: data.level,
      stagesCount: data.stages.length,
      itemsCount: data.stages.reduce((acc, s) => acc + s.items.length, 0),
      problemsCount: uniqueSlugs.length,
      estimatedHours: data.estimatedHours,
      tags: data.tags,
    };

    if (dryRun) {
      return res.json({
        valid: true,
        dryRun: true,
        message: "Dry-run validation successful. No database records modified.",
        summary,
      });
    }

    // 3. Atomic Database Upsert Transaction
    const existingPlan = await prisma.studyPlan.findUnique({
      where: { slug: data.slug },
    });

    const savedPlan = await prisma.$transaction(async (tx) => {
      // Create or update tags
      const tagRecords = await Promise.all(
        data.tags.map((tagName) =>
          tx.planTag.upsert({
            where: { name: tagName },
            update: {},
            create: { name: tagName },
          })
        )
      );

      // Create or update plan
      const plan = await tx.studyPlan.upsert({
        where: { slug: data.slug },
        update: {
          title: data.title,
          shortDesc: data.shortDesc,
          goal: data.goal,
          level: data.level,
          estimatedHours: data.estimatedHours,
          coverIcon: data.coverIcon,
          version: existingPlan ? existingPlan.version + 1 : 1,
        },
        create: {
          slug: data.slug,
          title: data.title,
          shortDesc: data.shortDesc,
          goal: data.goal,
          level: data.level,
          estimatedHours: data.estimatedHours,
          coverIcon: data.coverIcon,
          status: "DRAFT",
          version: 1,
        },
      });

      // Connect tags
      await tx.studyPlanTag.deleteMany({ where: { planId: plan.id } });
      await tx.studyPlanTag.createMany({
        data: tagRecords.map((t) => ({ planId: plan.id, tagId: t.id })),
      });

      // Clear existing stages & items if updating
      if (existingPlan) {
        await tx.planStage.deleteMany({ where: { planId: plan.id } });
      }

      // Insert stages and items
      for (let sIdx = 0; sIdx < data.stages.length; sIdx++) {
        const stageData = data.stages[sIdx];
        const stage = await tx.planStage.create({
          data: {
            planId: plan.id,
            title: stageData.title,
            description: stageData.description || null,
            order: sIdx,
          },
        });

        for (let iIdx = 0; iIdx < stageData.items.length; iIdx++) {
          const itemData = stageData.items[iIdx];
          await tx.planItem.create({
            data: {
              stageId: stage.id,
              stableId: itemData.stableId || randomUUID(),
              type: itemData.type,
              title: itemData.title,
              estimatedMins: itemData.estimatedMins,
              order: iIdx,
              contentJson: itemData.contentJson || null,
              url: itemData.url || null,
              problemSlug: itemData.problemSlug || null,
              checkpointRule: itemData.checkpointRule || null,
            },
          });
        }
      }

      // 4. Create or update plan badge
      await tx.planBadge.create({
        data: {
          planId: plan.id,
          name: `${data.title} Master`,
          description: `Successfully completed all stages and verified problems in ${data.title}.`,
          icon: "Award",
        },
      });

      return plan;
    });

    return res.json({
      valid: true,
      dryRun: false,
      message: `Study plan "${savedPlan.title}" successfully imported and saved!`,
      planId: savedPlan.id,
      slug: savedPlan.slug,
      version: savedPlan.version,
      summary,
    });
  } catch (error: any) {
    console.error("Admin import study plan error:", error);
    return res.status(500).json({ error: error?.message || "Failed to import study plan" });
  }
});

// GET /api/admin/study-plans/:id/export - Export plan as valid JSON
router.get("/:id/export", async (req: AuthenticatedAdminRequest, res: Response) => {
  try {
    const { id } = req.params;

    const plan = await prisma.studyPlan.findUnique({
      where: { id },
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
    });

    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    const exported: StudyPlanImport = {
      title: plan.title,
      slug: plan.slug,
      shortDesc: plan.shortDesc,
      goal: plan.goal as any,
      level: plan.level as any,
      estimatedHours: plan.estimatedHours,
      coverIcon: plan.coverIcon,
      tags: plan.tags.map((t) => t.tag.name),
      stages: plan.stages.map((stage) => ({
        title: stage.title,
        description: stage.description || undefined,
        items: stage.items.map((item) => ({
          stableId: item.stableId,
          type: item.type as any,
          title: item.title,
          estimatedMins: item.estimatedMins,
          contentJson: item.contentJson || undefined,
          url: item.url || undefined,
          problemSlug: item.problemSlug || undefined,
          checkpointRule: item.checkpointRule || undefined,
        })),
      })),
    };

    return res.json(exported);
  } catch (error) {
    console.error("Admin export study plan error:", error);
    return res.status(500).json({ error: "Failed to export study plan" });
  }
});

// POST /api/admin/study-plans/:id/publish - Validate publication gate and publish
router.post("/:id/publish", async (req: AuthenticatedAdminRequest, res: Response) => {
  try {
    const { id } = req.params;

    const plan = await prisma.studyPlan.findUnique({
      where: { id },
      include: {
        stages: {
          include: { items: true },
        },
      },
    });

    if (!plan) {
      return res.status(404).json({ error: "Plan not found" });
    }

    // Validation Gates
    if (plan.stages.length === 0) {
      return res.status(400).json({ error: "Cannot publish: plan must contain at least 1 stage" });
    }

    const allItems = plan.stages.flatMap((s) => s.items);
    if (allItems.length === 0) {
      return res.status(400).json({ error: "Cannot publish: plan stages must contain at least 1 item" });
    }

    const invalidItems = allItems.filter(
      (item) => !item.title || (item.type === "PROBLEM" && !item.problemSlug)
    );

    if (invalidItems.length > 0) {
      return res.status(400).json({
        error: `Cannot publish: ${invalidItems.length} item(s) are missing required fields.`,
      });
    }

    const updated = await prisma.studyPlan.update({
      where: { id },
      data: { status: "PUBLISHED" },
    });

    return res.json({
      success: true,
      message: `Study plan "${updated.title}" is now PUBLISHED!`,
      status: updated.status,
    });
  } catch (error) {
    console.error("Admin publish study plan error:", error);
    return res.status(500).json({ error: "Failed to publish study plan" });
  }
});

// DELETE /api/admin/study-plans/:id - Archive or delete plan
router.delete("/:id", async (req: AuthenticatedAdminRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { archiveOnly = true } = req.query;

    if (archiveOnly === "false") {
      await prisma.studyPlan.delete({ where: { id } });
      return res.json({ success: true, message: "Study plan permanently deleted" });
    } else {
      await prisma.studyPlan.update({
        where: { id },
        data: { status: "ARCHIVED" },
      });
      return res.json({ success: true, message: "Study plan archived" });
    }
  } catch (error) {
    console.error("Admin delete study plan error:", error);
    return res.status(500).json({ error: "Failed to delete/archive study plan" });
  }
});

export default router;
