"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_js_1 = require("../lib/prisma.js");
const router = (0, express_1.Router)();
// GET /api/problems - List all problems with optional query filters
router.get("/", async (req, res) => {
    try {
        const { difficulty, category, search } = req.query;
        const where = {};
        if (difficulty && difficulty !== "ALL") {
            where.difficulty = String(difficulty).toUpperCase();
        }
        if (category && category !== "ALL") {
            where.category = String(category);
        }
        if (search) {
            const searchStr = String(search);
            where.OR = [
                { title: { contains: searchStr } },
                { category: { contains: searchStr } },
                { description: { contains: searchStr } },
            ];
        }
        const problems = await prisma_js_1.prisma.problem.findMany({
            where,
            select: {
                id: true,
                title: true,
                slug: true,
                difficulty: true,
                category: true,
                acceptanceRate: true,
            },
            orderBy: { createdAt: "asc" },
        });
        return res.json(problems);
    }
    catch (error) {
        console.error("Error fetching problems:", error);
        return res.status(500).json({ error: "Failed to fetch problems" });
    }
});
// GET /api/problems/:slug - Problem detail by slug
router.get("/:slug", async (req, res) => {
    try {
        const { slug } = req.params;
        const problem = await prisma_js_1.prisma.problem.findUnique({
            where: { slug },
            include: {
                testCases: {
                    select: {
                        id: true,
                        input: true,
                        expectedOutput: true,
                        isHidden: true,
                        explanation: true,
                    },
                },
            },
        });
        if (!problem) {
            return res.status(404).json({ error: "Problem not found" });
        }
        // Safely parse JSON strings for SQLite
        let starterCodeObj = {};
        let hintsArr = [];
        try {
            starterCodeObj = typeof problem.starterCode === "string" ? JSON.parse(problem.starterCode) : problem.starterCode;
        }
        catch {
            starterCodeObj = {};
        }
        try {
            hintsArr = typeof problem.hints === "string" ? JSON.parse(problem.hints) : problem.hints;
        }
        catch {
            hintsArr = [];
        }
        return res.json({
            ...problem,
            starterCode: starterCodeObj,
            hints: hintsArr,
        });
    }
    catch (error) {
        console.error("Error fetching problem detail:", error);
        return res.status(500).json({ error: "Failed to fetch problem" });
    }
});
exports.default = router;
