import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";

const JWT_SECRET = process.env.JWT_SECRET || "nexus-super-secret-key-change-in-prod";

export interface AuthenticatedAdminRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
    role: string;
  };
}

export async function requireAdmin(
  req: AuthenticatedAdminRequest,
  res: Response,
  next: NextFunction
) {
  try {
    let userEmail: string | null = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.email) userEmail = decoded.email;
    } else if (req.headers["x-user-email"]) {
      userEmail = String(req.headers["x-user-email"]);
    } else if (req.query.email) {
      userEmail = String(req.query.email);
    }

    if (!userEmail) {
      return res.status(401).json({ error: "Authentication token or session required" });
    }

    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      select: { id: true, email: true, username: true, role: true },
    });

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    if (user.role !== "ADMIN") {
      return res.status(403).json({ error: "Forbidden: ADMIN privileges required" });
    }

    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid authentication credentials" });
  }
}
