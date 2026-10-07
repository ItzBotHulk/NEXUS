"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const prisma_js_1 = require("../lib/prisma.js");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
exports.authRouter = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";
const registerSchema = zod_1.z.object({
    role: zod_1.z.enum(["USER", "COMPANY"]).default("USER"),
    username: zod_1.z.string().min(3).max(30),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(6),
    companyName: zod_1.z.string().optional(),
    website: zod_1.z.string().optional(),
    industry: zod_1.z.string().optional(),
    companySize: zod_1.z.string().optional(),
});
exports.authRouter.post("/register", async (req, res) => {
    try {
        const result = registerSchema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({ error: result.error.errors[0].message });
        }
        const { role, username, email, password, companyName, website, industry, companySize } = result.data;
        const existing = await prisma_js_1.prisma.user.findFirst({
            where: { OR: [{ email }, { username }] },
        });
        if (existing) {
            return res.status(400).json({ error: "An account with this email or username already exists" });
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 10);
        let companySlug = "";
        if (role === "COMPANY" && companyName) {
            const baseSlug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
            companySlug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;
        }
        const newUser = await prisma_js_1.prisma.user.create({
            data: {
                email,
                username,
                passwordHash,
                role: role || "USER",
                profile: {
                    create: {
                        bio: role === "COMPANY" ? `${companyName} Hiring Team on NEXUS.` : "Competitive Coder on NEXUS.",
                        currentRank: "BRONZE",
                        rating: 1200,
                    },
                },
                ...(role === "COMPANY" && companyName
                    ? {
                        company: {
                            create: {
                                name: companyName,
                                slug: companySlug,
                                website: website || "",
                                industry: industry || "Technology",
                                companySize: companySize || "11-50",
                                planTier: "FREE",
                                challengeCredits: 1,
                                isVerified: true,
                            },
                        },
                    }
                    : {}),
            },
            include: {
                profile: true,
                company: true,
            },
        });
        const token = jsonwebtoken_1.default.sign({ id: newUser.id, email: newUser.email, role: newUser.role, companyId: newUser.company?.id }, JWT_SECRET, { expiresIn: "7d" });
        return res.status(201).json({
            message: "User registered successfully",
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
                username: newUser.username,
                role: newUser.role,
                company: newUser.company,
            },
        });
    }
    catch (err) {
        console.error("Register error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
exports.authRouter.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }
        const user = await prisma_js_1.prisma.user.findUnique({
            where: { email },
            include: { profile: true, company: true },
        });
        if (!user || !user.passwordHash) {
            return res.status(401).json({ error: "Invalid email or password" });
        }
        const valid = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!valid) {
            return res.status(401).json({ error: "Invalid email or password" });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role, companyId: user.company?.id }, JWT_SECRET, { expiresIn: "7d" });
        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                role: user.role,
                company: user.company,
            },
        });
    }
    catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ error: "Internal server error" });
    }
});
exports.default = exports.authRouter;
