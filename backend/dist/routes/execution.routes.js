"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const prisma_js_1 = require("../lib/prisma.js");
const runner_js_1 = require("../lib/runner.js");
const rateLimit_js_1 = require("../lib/rateLimit.js");
const router = (0, express_1.Router)();
const runSchema = zod_1.z.object({
    code: zod_1.z.string().min(1, "Code cannot be empty"),
    language: zod_1.z.string().min(1, "Language is required"),
    testCases: zod_1.z.array(zod_1.z.object({
        input: zod_1.z.string(),
        expectedOutput: zod_1.z.string(),
    })).min(1, "At least one testcase is required"),
});
const submitSchema = zod_1.z.object({
    problemId: zod_1.z.string().optional(),
    slug: zod_1.z.string().optional(),
    code: zod_1.z.string().min(1, "Code cannot be empty"),
    language: zod_1.z.string().min(1, "Language is required"),
    userId: zod_1.z.string().optional(),
});
// POST /api/execution/run
router.post("/run", async (req, res) => {
    try {
        const rateId = req.ip || "run-ip";
        const rate = (0, rateLimit_js_1.checkRateLimit)(`run:${rateId}`, 20, 60000);
        if (!rate.allowed) {
            return res.status(429).json({ error: "Rate limit exceeded. Please wait a moment." });
        }
        const result = runSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({ error: result.error.errors[0]?.message || "Invalid payload" });
        }
        const { code, language, testCases } = result.data;
        const executionResult = await (0, runner_js_1.executeTestCases)(code, language, testCases, false);
        return res.json(executionResult);
    }
    catch (error) {
        console.error("Execution error:", error);
        return res.status(500).json({ error: "Execution service error" });
    }
});
// POST /api/execution/submit
router.post("/submit", async (req, res) => {
    try {
        const userId = req.body.userId || req.headers["x-user-id"];
        const rateId = userId || req.ip || "submit-ip";
        const rate = (0, rateLimit_js_1.checkRateLimit)(`submit:${rateId}`, 10, 60000);
        if (!rate.allowed) {
            return res.status(429).json({ error: "Rate limit exceeded. Please wait a moment." });
        }
        const result = submitSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({ error: result.error.errors[0]?.message || "Invalid payload" });
        }
        const { problemId, slug, code, language } = result.data;
        const problem = await prisma_js_1.prisma.problem.findFirst({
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
        const testCasesToRun = problem.testCases.length > 0
            ? problem.testCases.map((tc) => ({
                input: tc.input,
                expectedOutput: tc.expectedOutput,
                isHidden: tc.isHidden,
            }))
            : [{ input: "sample_input", expectedOutput: "sample_output", isHidden: false }];
        const executionResult = await (0, runner_js_1.executeTestCases)(code, language, testCasesToRun, true);
        const isAccepted = executionResult.status === "ACCEPTED";
        const memMb = parseFloat(executionResult.memory) || 14.0;
        let submissionId = "sim-" + Date.now();
        if (userId) {
            const sub = await prisma_js_1.prisma.submission.create({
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
                const priorSolve = await prisma_js_1.prisma.submission.findFirst({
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
                    const diffField = diff === "HARD" ? "hardSolved" : diff === "MEDIUM" ? "mediumSolved" : "easySolved";
                    await prisma_js_1.prisma.profile.update({
                        where: { userId },
                        data: {
                            [diffField]: { increment: 1 },
                            xp: { increment: baseXP },
                            rating: { increment: 15 },
                            currentStreak: { increment: 1 },
                        },
                    });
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
    }
    catch (error) {
        console.error("Submission error:", error);
        return res.status(500).json({ error: "Submission service error" });
    }
});
exports.default = router;
