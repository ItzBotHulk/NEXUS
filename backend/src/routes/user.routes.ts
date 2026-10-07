import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "nexus-super-secret-key-change-in-prod";

// Helper to extract user email from Authorization Bearer token or fallback
function getUserEmail(req: Request): string {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.email) return decoded.email;
    } catch {
      // Ignore invalid token and fall back
    }
  }
  // Query param fallback or default demo user
  if (req.query.email) return String(req.query.email);
  return "alex@nexus.dev";
}

// GET /api/user/profile
router.get("/profile", async (req: Request, res: Response) => {
  try {
    const userEmail = getUserEmail(req);

    const user = await prisma.user.findUnique({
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
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return res.status(500).json({ error: "Failed to fetch user profile" });
  }
});

export default router;
