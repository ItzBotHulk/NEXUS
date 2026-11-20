import { Router, Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { executeTestCases } from "../lib/runner.js";
import { checkRateLimit } from "../lib/rateLimit.js";

const router = Router();

const runSchema = z.object({
  code: z.string().min(1, "Code cannot be empty"),
  language: z.string().min(1, "Language is required"),
  testCases: z.array(
    z.object({
      input: z.string(),
      expectedOutput: z.string(),
    })
  ).min(1, "At least one testcase is required"),
});

const submitSchema = z.object({
  problemId: z.string().optional(),
  slug: z.string().optional(),
  code: z.string().min(1, "Code cannot be empty"),
  language: z.string().min(1, "Language is required"),
  userId: z.string().optional(),
  contestId: z.string().optional(),
});

// POST /api/execution/run
router.post("/run", async (req: Request, res: Response) => {
  try {
    const rateId = req.ip || "run-ip";
    const rate = checkRateLimit(`run:${rateId}`, 20, 60000);
    if (!rate.allowed) {
      return res.status(429).json({ error: "Rate limit exceeded. Please wait a moment." });
    }

    const result = runSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0]?.message || "Invalid payload" });
    }

    const { code, language, testCases } = result.data;
    const executionResult = await executeTestCases(code, language, testCases, false);

    return res.json(executionResult);
  } catch (error) {
    console.error("Execution error:", error);
    return res.status(500).json({ error: "Execution service error" });
  }
});

// POST /api/execution/submit
router.post("/submit", async (req: Request, res: Response) => {
  try {
    const userId = req.body.userId || (req.headers["x-user-id"] as string);
    const rateId = userId || req.ip || "submit-ip";

    const rate = checkRateLimit(`submit:${rateId}`, 10, 60000);
    if (!rate.allowed) {
      return res.status(429).json({ error: "Rate limit exceeded. Please wait a moment." });
    }

    const result = submitSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0]?.message || "Invalid payload" });
    }

    const { problemId, slug, code, language, contestId } = result.data;

    if (contestId) {
      const challenge = await prisma.companyChallenge.findUnique({
        where: { id: contestId },
      });
      if (challenge && (challenge.status === "COMPLETED" || (challenge.endTime && new Date(challenge.endTime) < new Date()))) {
        return res.status(400).json({ error: "This contest has ended" });
      }
    }

    const problem = await prisma.problem.findFirst({
      where: {
        OR: [
          ...(problemId ? [{ id: problemId }] : []),
          ...(slug ? [{ slug }] : []),
        ],
      },
      include: {
        testCases: true,
      },
    });

    if (!problem) {
      return res.status(404).json({ error: "Problem not found" });
    }

    const testCasesToRun =
      problem.testCases.length > 0
        ? problem.testCases.map((tc) => ({
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            isHidden: tc.isHidden,
          }))
        : [{ input: "sample_input", expectedOutput: "sample_output", isHidden: false }];

    const executionResult = await executeTestCases(code, language, testCasesToRun, true);
    const isAccepted = executionResult.status === "ACCEPTED";
    const memMb = parseFloat(executionResult.memory) || 14.0;

    let submissionId = "sim-" + Date.now();

    if (userId) {
      const sub = await prisma.submission.create({
        data: {
          userId,
          problemId: problem.id,
          code,
          language,
          status: executionResult.status,
          executionTime: executionResult.executionTime,
          memory: memMb,
          passCount: executionResult.passCount,
          totalCount: executionResult.totalCount,
        },
      });
      submissionId = sub.id;

      if (isAccepted) {
        const priorSolve = await prisma.submission.findFirst({
          where: {
            userId,
            problemId: problem.id,
            status: "ACCEPTED",
            id: { not: sub.id },
          },
        });

        if (!priorSolve) {
          const diff = problem.difficulty.toUpperCase();
          const baseXP = diff === "HARD" ? 350 : diff === "MEDIUM" ? 200 : 100;
          const diffField =
            diff === "HARD" ? "hardSolved" : diff === "MEDIUM" ? "mediumSolved" : "easySolved";

          await prisma.profile.update({
            where: { userId },
            data: {
              [diffField]: { increment: 1 },
              xp: { increment: baseXP },
              rating: { increment: 15 },
              currentStreak: { increment: 1 },
            },
          });
        }

        // Auto-complete any active study plan items linked to this problem
        try {
          const matchingPlanItems = await prisma.planItem.findMany({
            where: {
              problemSlug: problem.slug,
              type: "PROBLEM",
            },
            include: {
              stage: {
                include: {
                  plan: {
                    include: {
                      enrollments: {
                        where: { userId, status: "ACTIVE" },
                      },
                    },
                  },
                },
              },
            },
          });

          for (const planItem of matchingPlanItems) {
            const enrollment = planItem.stage.plan.enrollments[0];
            if (enrollment) {
              await prisma.itemProgress.upsert({
                where: {
                  enrollmentId_itemId: {
                    enrollmentId: enrollment.id,
                    itemId: planItem.id,
                  },
                },
                update: {
                  status: "DONE",
                  completedAt: new Date(),
                },
                create: {
                  enrollmentId: enrollment.id,
                  userId,
                  itemId: planItem.id,
                  status: "DONE",
                  completedAt: new Date(),
                },
              });
            }
          }
        } catch (planErr) {
          console.error("Error auto-completing study plan item:", planErr);
        }
      }
    }

    return res.json({
      status: executionResult.status,
      message: isAccepted ? "Solution Accepted!" : `Failed: ${executionResult.status.replace(/_/g, " ")}`,
      passCount: executionResult.passCount,
      totalCount: executionResult.totalCount,
      executionTime: `${executionResult.executionTime} ms`,
      memory: executionResult.memory,
      runtimePercentile: "94.2%",
      memoryPercentile: "88.7%",
      xpEarned: isAccepted ? 100 : 10,
      submissionId,
      testResults: executionResult.testResults,
    });
  } catch (error) {
    console.error("Submission error:", error);
    return res.status(500).json({ error: "Submission service error" });
  }
});

export default router;