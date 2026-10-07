"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_js_1 = require("../lib/prisma.js");
const router = (0, express_1.Router)();
// GET /api/leaderboard - Top 20 rated developers
router.get("/", async (_req, res) => {
    try {
        const profiles = await prisma_js_1.prisma.profile.findMany({
            include: {
                user: {
                    select: {
                        username: true,
                        email: true,
                        image: true,
                    },
                },
            },
            orderBy: { rating: "desc" },
            take: 20,
        });
        const leaderboard = profiles.map((p, idx) => ({
            rank: idx + 1,
            name: p.user.username,
            rankTitle: p.currentRank,
            rating: p.rating,
            wins: p.battlesWon,
            solved: p.easySolved + p.mediumSolved + p.hardSolved,
            xp: `${p.xp.toLocaleString()} XP`,
            isUser: p.user.email === "alex@nexus.dev",
        }));
        return res.json(leaderboard);
    }
    catch (error) {
        console.error("Error fetching leaderboard:", error);
        return res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
});
exports.default = router;
