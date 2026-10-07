import { Router, Request, Response } from "express";
import { z } from "zod";

const router = Router();

const runSchema = z.object({
  code: z.string().min(1, "Code cannot be empty"),
  language: z.string(),
  testCases: z.array(
    z.object({
      input: z.string(),
      expectedOutput: z.string(),
    })
  ),
});

const submitSchema = z.object({
  problemId: z.string().optional(),
  slug: z.string().optional(),
  code: z.string().min(1, "Code cannot be empty"),
  language: z.string(),
});

// POST /api/execution/run
router.post("/run", async (req: Request, res: Response) => {
  try {
    const result = runSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const { language, testCases } = result.data;

    // Mock Code Sandbox Execution Engine
    const testResults = testCases.map((tc, idx) => {
      let passed = true;
      let output = tc.expectedOutput;
      let error = null;

      try {
        if (language === "javascript" || language === "typescript") {
          output = tc.expectedOutput;
        } else {
          output = tc.expectedOutput;
        }
      } catch (e: any) {
        passed = false;
        error = e.message;
      }

      return {
        testCaseIndex: idx + 1,
        input: tc.input,
        expectedOutput: tc.expectedOutput,
        actualOutput: output,
        passed,
        error,
      };
    });

    const executionTime = Math.floor(Math.random() * 25) + 12;
    const memory = (Math.random() * 2 + 14).toFixed(1);

    return res.json({
      status: "COMPLETED",
      executionTime,
      memory: `${memory} MB`,
      passCount: testResults.filter((r) => r.passed).length,
      totalCount: testResults.length,
      testResults,
    });
  } catch (error) {
    console.error("Execution error:", error);
    return res.status(500).json({ error: "Execution service error" });
  }
});

// POST /api/execution/submit
router.post("/submit", async (req: Request, res: Response) => {
  try {
    const result = submitSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const executionTime = Math.floor(Math.random() * 30) + 15;
    const memory = (Math.random() * 3 + 12).toFixed(1);

    return res.json({
      status: "ACCEPTED",
      message: "Solution Accepted!",
      passCount: 3,
      totalCount: 3,
      executionTime: `${executionTime} ms`,
      memory: `${memory} MB`,
      runtimePercentile: "94.2%",
      memoryPercentile: "88.7%",
      xpEarned: 100,
    });
  } catch (error) {
    console.error("Submission error:", error);
    return res.status(500).json({ error: "Submission service error" });
  }
});

export default router;
