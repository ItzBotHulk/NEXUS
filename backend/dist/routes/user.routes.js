"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_js_1 = require("../lib/prisma.js");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || "nexus-super-secret-key-change-in-prod";
// Helper to extract user email from Authorization Bearer token or fallback
function getUserEmail(req) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        try {
            const token = authHeader.split(" ")[1];
            const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
            if (decoded?.email)
                return decoded.email;
        }
        catch {
            // Ignore invalid token and fall back
        }
    }
    // Query param fallback or default demo user
    if (req.query.email)
        return String(req.query.email);
    return "alex@nexus.dev";
}
// GET /api/user/profile
router.get("/profile", async (req, res) => {
    try {
        const userEmail = getUserEmail(req);
        const user = await prisma_js_1.prisma.user.findUnique({
            where: { email: userEmail },
            include: {
                profile: true,
                achievements: {
                    include: { achievement: true },
                },
            },
        });
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }
        return res.json(user);
    }
    catch (error) {
        console.error("Error fetching user profile:", error);
        return res.status(500).json({ error: "Failed to fetch user profile" });
    }
});
exports.default = router;
