"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.companyRouter = void 0;
const express_1 = require("express");
const prisma_js_1 = require("../lib/prisma.js");
const zod_1 = require("zod");
exports.companyRouter = (0, express_1.Router)();
const createChallengeSchema = zod_1.z.object({
    companyId: zod_1.z.string().optional(),
    title: zod_1.z.string().min(3),
    description: zod_1.z.string().min(10),
    jobRole: zod_1.z.string().optional(),
    salaryRange: zod_1.z.string().optional(),
    location: zod_1.z.string().optional().default("Remote"),
    minRatingRequired: zod_1.z.number().int().default(1200),
    durationMinutes: zod_1.z.number().int().default(90),
    problemIds: zod_1.z.array(zod_1.z.string()).default([]),
    prizePool: zod_1.z.string().optional(),
});
// GET /api/company/challenges - list challenges
exports.companyRouter.get("/challenges", async (req, res) => {
    try {
        const isPublic = req.query.public === "true";
        const userId = req.headers["x-user-id"];
        const challenges = await prisma_js_1.prisma.companyChallenge.findMany({
            where: {
                status: { in: ["ACTIVE", "UPCOMING"] },
            },
            include: {
                company: {
                    select: {
                        id: true,
                        name: true,
                        logo: true,
                        industry: true,
                        website: true,
                        isVerified: true,
                    },
                },
                participants: userId
                    ? {
                        where: { userId },
                        select: { id: true, status: true, score: true },
                    }
                    : false,
                _count: {
                    select: { participants: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });
        const formatted = challenges.map((ch) => ({
            ...ch,
            isRegistered: Boolean(ch.participants && ch.participants.length > 0),
            myParticipant: ch.participants?.[0] || null,
        }));
        return res.json(formatted);
    }
    catch (err) {
        console.error("Fetch challenges error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
// GET /api/company/challenges/:id - single challenge details
exports.companyRouter.get("/challenges/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.headers["x-user-id"];
        const challenge = await prisma_js_1.prisma.companyChallenge.findUnique({
            where: { id },
            include: {
                company: true,
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                username: true,
                                profile: true,
                            },
                        },
                    },
                    orderBy: { score: "desc" },
                },
            },
        });
        if (!challenge) {
            return res.status(404).json({ error: "Challenge not found" });
        }
        let problemList = [];
        try {
            const problemIds = JSON.parse(challenge.problemIds || "[]");
            if (problemIds.length > 0) {
                problemList = await prisma_js_1.prisma.problem.findMany({
                    where: { id: { in: problemIds } },
                    select: {
                        id: true,
                        title: true,
                        slug: true,
                        difficulty: true,
                        category: true,
                        acceptanceRate: true,
                    },
                });
            }
        }
        catch (e) {
            console.error(e);
        }
        const myParticipant = userId
            ? challenge.participants.find((p) => p.userId === userId) || null
            : null;
        return res.json({
            challenge,
            problems: problemList,
            isRegistered: Boolean(myParticipant),
            myParticipant,
        });
    }
    catch (err) {
        console.error("Get challenge error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
// POST /api/company/challenges/:id/register - register candidate with rating gate
exports.companyRouter.post("/challenges/:id/register", async (req, res) => {
    try {
        const { id: challengeId } = req.params;
        const userId = req.body.userId || req.headers["x-user-id"];
        if (!userId) {
            return res.status(401).json({ error: "Please log in to participate" });
        }
        const [challenge, user] = await Promise.all([
            prisma_js_1.prisma.companyChallenge.findUnique({ where: { id: challengeId } }),
            prisma_js_1.prisma.user.findUnique({ where: { id: userId }, include: { profile: true } }),
        ]);
        if (!challenge)
            return res.status(404).json({ error: "Challenge not found" });
        if (!user || !user.profile)
            return res.status(404).json({ error: "User profile not found" });
        const userRating = user.profile.rating || 1200;
        const requiredRating = challenge.minRatingRequired || 1200;
        if (userRating < requiredRating) {
            const deficit = requiredRating - userRating;
            return res.status(403).json({
                error: "Rating Gate Locked",
                requiredRating,
                userRating,
                deficit,
                message: `Requires a minimum rating of ${requiredRating}. Your rating is ${userRating}. Win ~${Math.ceil(deficit / 25)} more battles to unlock!`,
            });
        }
        const existing = await prisma_js_1.prisma.challengeParticipant.findUnique({
            where: {
                challengeId_userId: { challengeId, userId: user.id },
            },
        });
        if (existing) {
            return res.json({ message: "Already registered", participant: existing });
        }
        const participant = await prisma_js_1.prisma.challengeParticipant.create({
            data: {
                challengeId,
                userId: user.id,
                status: "REGISTERED",
            },
        });
        return res.json({ message: "Registration successful!", participant });
    }
    catch (err) {
        console.error("Challenge register error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
// POST /api/company/challenges - create challenge
exports.companyRouter.post("/challenges", async (req, res) => {
    try {
        const userId = req.body.userId || req.headers["x-user-id"];
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        const company = await prisma_js_1.prisma.company.findUnique({ where: { userId } });
        if (!company) {
            return res.status(403).json({ error: "Only companies can create challenges" });
        }
        if (company.challengeCredits <= 0) {
            return res.status(402).json({ error: "No challenge credits remaining", needsUpgrade: true });
        }
        const result = createChallengeSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({ error: result.error.errors[0].message });
        }
        const { title, description, jobRole, salaryRange, location, minRatingRequired, durationMinutes, problemIds, prizePool } = result.data;
        const baseSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
        const slug = `${baseSlug}-${Math.random().toString(36).substring(2, 6)}`;
        const [challenge] = await prisma_js_1.prisma.$transaction([
            prisma_js_1.prisma.companyChallenge.create({
                data: {
                    companyId: company.id,
                    title,
                    slug,
                    description,
                    jobRole: jobRole || null,
                    salaryRange: salaryRange || null,
                    location: location || "Remote",
                    minRatingRequired,
                    durationMinutes,
                    problemIds: JSON.stringify(problemIds),
                    prizePool: prizePool || null,
                    status: "ACTIVE",
                },
            }),
            prisma_js_1.prisma.company.update({
                where: { id: company.id },
                data: { challengeCredits: { decrement: 1 } },
            }),
        ]);
        return res.status(201).json({ message: "Challenge published", challenge });
    }
    catch (err) {
        console.error("Create challenge error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
// PATCH /api/company/profile - update company details
exports.companyRouter.patch("/profile", async (req, res) => {
    try {
        const userId = req.body.userId || req.headers["x-user-id"];
        if (!userId) {
            return res.status(401).json({ error: "Unauthorized" });
        }
        const company = await prisma_js_1.prisma.company.findUnique({ where: { userId } });
        if (!company) {
            return res.status(403).json({ error: "Only companies can update company profile" });
        }
        const { name, industry, website, companySize, description, logo } = req.body;
        const updated = await prisma_js_1.prisma.company.update({
            where: { id: company.id },
            data: {
                ...(name ? { name } : {}),
                ...(industry ? { industry } : {}),
                ...(website !== undefined ? { website } : {}),
                ...(companySize ? { companySize } : {}),
                ...(description !== undefined ? { description } : {}),
                ...(logo !== undefined ? { logo } : {}),
            },
        });
        return res.json({ message: "Company profile updated", company: updated });
    }
    catch (err) {
        console.error("Update company profile error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
exports.default = exports.companyRouter;
