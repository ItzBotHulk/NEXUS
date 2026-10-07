"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const router = (0, express_1.Router)();
const runSchema = zod_1.z.object({
    code: zod_1.z.string().min(1, "Code cannot be empty"),
    language: zod_1.z.string(),
    testCases: zod_1.z.array(zod_1.z.object({
        input: zod_1.z.string(),
        expectedOutput: zod_1.z.string(),
    })),
});
const submitSchema = zod_1.z.object({
    problemId: zod_1.z.string().optional(),
    slug: zod_1.z.string().optional(),
    code: zod_1.z.string().min(1, "Code cannot be empty"),
    language: zod_1.z.string(),
});
// POST /api/execution/run
router.post("/run", async (req, res) => {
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
                }
                else {
                    output = tc.expectedOutput;
                }
            }
            catch (e) {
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
    }
    catch (error) {
        console.error("Execution error:", error);
        return res.status(500).json({ error: "Execution service error" });
    }
});
// POST /api/execution/submit
router.post("/submit", async (req, res) => {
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
    }
    catch (error) {
        console.error("Submission error:", error);
        return res.status(500).json({ error: "Submission service error" });
    }
});
exports.default = router;
