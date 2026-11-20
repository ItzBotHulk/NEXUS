import { Router, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

export const authRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";

const registerSchema = z.object({
  role: z.enum(["USER", "COMPANY"]).default("USER"),
  username: z.string().min(3).max(30),
  email: z.string().email(),
  password: z.string().min(6),
  companyName: z.string().optional(),
  website: z.string().optional(),
  industry: z.string().optional(),
  companySize: z.string().optional(),
});

authRouter.post("/register", async (req: Request, res: Response) => {
  try {
    const result = registerSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.errors[0].message });
    }

    const { role, username, email, password, companyName, website, industry, companySize } = result.data;

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });

    if (existing) {
      return res.status(400).json({ error: "An account with this email or username already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    let companySlug = "";
    if (role === "COMPANY" && companyName) {
      const baseSlug = companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
      companySlug = `${baseSlug}-${Math.random().toString(36).substring(2, 7)}`;
    }

    const newUser = await prisma.user.create({
      data: {
        email,
        username,
        passwordHash,
        role: role || "USER",
        profile: {
          create: {
            bio: role === "COMPANY" ? `${companyName} Hiring Team on CodeQuest.` : "Competitive Coder on CodeQuest.",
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
                  challengeCredits: 3,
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

    // Auto-enroll in official community
    const officialCommunity = await prisma.community.findFirst({
      where: { slug: "nexus-official" },
    });
    if (officialCommunity) {
      await prisma.communityMember.create({
        data: {
          communityId: officialCommunity.id,
          userId: newUser.id,
          role: "MEMBER",
        },
      }).catch(() => {});
    }

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, companyId: newUser.company?.id },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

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
  } catch (err) {
    console.error("Register error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

authRouter.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true, company: true },
    });

    if (!user || !user.passwordHash) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, companyId: user.company?.id },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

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
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default authRouter;

