import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import sharp from "sharp";
import { prisma } from "../lib/prisma.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "nexus-super-secret-key-change-in-prod";

// Helper to extract user email from Authorization Bearer token, x-user-email, or fallback
export function getUserEmail(req: Request): string {
  const customHeader = req.headers["x-user-email"];
  if (customHeader) return String(customHeader);

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.email) return decoded.email;
    } catch {
      // Fall through
    }
  }

  if (req.query.email) return String(req.query.email);
  return "alex@nexus.dev";
}

// Canonical Public User Projection
export function getPublicUser(user: any) {
  const p = user.profile || {};
  const displayName = user.displayName || p.displayName || user.username || "CodeQuest Competitor";
  const avatarUrl = user.avatarUrl || user.image || p.avatar || null;
  const avatarVersion = typeof user.avatarVersion === "number" ? user.avatarVersion : 1;

  return {
    id: user.id,
    username: user.username,
    displayName,
    avatarUrl: avatarUrl ? `${avatarUrl}?v=${avatarVersion}` : null,
    avatarVersion,
    rating: typeof p.rating === "number" ? p.rating : 1200,
    tier: p.currentRank || "BRONZE",
    badges: (user.achievements || []).map((a: any) => a.achievement?.name || a.achievementId || a),
    role: user.role || "USER",
    bio: p.bio || "Competitive Coder on CodeQuest.",
    college: p.college || null,
    gradYear: p.gradYear || null,
    githubUrl: p.githubUrl || null,
    linkedinUrl: p.linkedinUrl || null,
    portfolioUrl: p.portfolioUrl || null,
    isPublic: p.isPublic !== false,
    getScouted: p.getScouted !== false,
    currentStreak: p.currentStreak || 0,
    longestStreak: p.longestStreak || 0,
    easySolved: p.easySolved || 0,
    mediumSolved: p.mediumSolved || 0,
    hardSolved: p.hardSolved || 0,
    battlesPlayed: p.battlesPlayed || 0,
    battlesWon: p.battlesWon || 0,
  };
}

// 1. GET /api/user/projection/:idOrUsername
router.get("/projection/:idOrUsername", async (req: Request, res: Response) => {
  try {
    const { idOrUsername } = req.params;
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ id: idOrUsername }, { username: idOrUsername }],
      },
      include: {
        profile: true,
        achievements: { include: { achievement: true } },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json(getPublicUser(user));
  } catch (error) {
    console.error("Error fetching user projection:", error);
    return res.status(500).json({ error: "Failed to fetch user projection" });
  }
});

// 2. GET /api/user/profile (Full self profile with settings)
router.get("/profile", async (req: Request, res: Response) => {
  try {
    const userEmail = getUserEmail(req);

    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: {
        profile: true,
        achievements: { include: { achievement: true } },
        company: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Ensure Profile exists
    let profile = user.profile;
    if (!profile) {
      profile = await prisma.profile.create({
        data: {
          userId: user.id,
          bio: "Competitive Coder on CodeQuest.",
          rating: 1200,
          currentRank: "BRONZE",
        },
      });
    }

    return res.json({
      ...user,
      profile,
      publicProjection: getPublicUser({ ...user, profile }),
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return res.status(500).json({ error: "Failed to fetch user profile" });
  }
});

// 3. PUT /api/user/profile (Update self profile and emit realtime user:updated)
router.put("/profile", async (req: Request, res: Response) => {
  try {
    const userEmail = getUserEmail(req);
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: { profile: true },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const {
      displayName,
      bio,
      college,
      gradYear,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
      languages,
      country,
      isPublic,
      getScouted,
      allowDuelRequests,
      theme,
      fontSize,
      highContrast,
      reducedMotion,
      editorKeybinding,
      editorTabSize,
      editorFontSize,
      editorAutocomplete,
      soundEffects,
      inAppNotifications,
      duelAlerts,
    } = req.body;

    // Update User model
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        displayName: displayName !== undefined ? displayName : user.displayName,
      },
    });

    // Update or create Profile model
    const updatedProfile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        displayName: displayName !== undefined ? displayName : undefined,
        bio: bio !== undefined ? bio : undefined,
        college: college !== undefined ? college : undefined,
        gradYear: gradYear !== undefined ? Number(gradYear) || null : undefined,
        githubUrl: githubUrl !== undefined ? githubUrl : undefined,
        linkedinUrl: linkedinUrl !== undefined ? linkedinUrl : undefined,
        portfolioUrl: portfolioUrl !== undefined ? portfolioUrl : undefined,
        languages: languages !== undefined ? languages : undefined,
        country: country !== undefined ? country : undefined,
        isPublic: isPublic !== undefined ? Boolean(isPublic) : undefined,
        getScouted: getScouted !== undefined ? Boolean(getScouted) : undefined,
        allowDuelRequests: allowDuelRequests !== undefined ? allowDuelRequests : undefined,
        theme: theme !== undefined ? theme : undefined,
        fontSize: fontSize !== undefined ? fontSize : undefined,
        highContrast: highContrast !== undefined ? Boolean(highContrast) : undefined,
        reducedMotion: reducedMotion !== undefined ? Boolean(reducedMotion) : undefined,
        editorKeybinding: editorKeybinding !== undefined ? editorKeybinding : undefined,
        editorTabSize: editorTabSize !== undefined ? Number(editorTabSize) : undefined,
        editorFontSize: editorFontSize !== undefined ? Number(editorFontSize) : undefined,
        editorAutocomplete: editorAutocomplete !== undefined ? Boolean(editorAutocomplete) : undefined,
        soundEffects: soundEffects !== undefined ? Boolean(soundEffects) : undefined,
        inAppNotifications: inAppNotifications !== undefined ? Boolean(inAppNotifications) : undefined,
        duelAlerts: duelAlerts !== undefined ? Boolean(duelAlerts) : undefined,
      },
      create: {
        userId: user.id,
        displayName: displayName || user.username,
        bio: bio || "Competitive Coder on CodeQuest.",
        college,
        gradYear: gradYear ? Number(gradYear) : null,
        githubUrl,
        linkedinUrl,
        portfolioUrl,
        languages: languages || "TypeScript,Python,C++",
        country: country || "Global",
        isPublic: isPublic !== undefined ? Boolean(isPublic) : true,
        getScouted: getScouted !== undefined ? Boolean(getScouted) : true,
      },
    });

    const publicProjection = getPublicUser({ ...updatedUser, profile: updatedProfile });

    // Emit realtime user:updated event over socket.io
    const io = req.app.get("io");
    if (io) {
      io.emit("user:updated", publicProjection);
    }

    return res.json({
      success: true,
      user: updatedUser,
      profile: updatedProfile,
      publicProjection,
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    return res.status(500).json({ error: "Failed to update profile" });
  }
});

// 4. POST /api/user/avatar (Upload avatar, strip EXIF, resize 256x256 & 512x512, cache-bust)
router.post("/avatar", async (req: Request, res: Response) => {
  try {
    const userEmail = getUserEmail(req);
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: { profile: true },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { imageBase64 } = req.body;
    if (!imageBase64 || typeof imageBase64 !== "string") {
      return res.status(400).json({ error: "Image data (base64) is required" });
    }

    // Strip data URL scheme prefix if present
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    // Local disk targets
    const uploadsDirs = [
      path.resolve(process.cwd(), "public/uploads/avatars"),
      path.resolve(process.cwd(), "../frontend/public/uploads/avatars"),
      path.resolve(process.cwd(), "../public/uploads/avatars"),
    ];

    for (const dir of uploadsDirs) {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
    }

    const filename256 = `${user.id}_256.webp`;
    const filename512 = `${user.id}_512.webp`;

    // Process 256x256 (strip EXIF by not calling .withMetadata())
    const buffer256 = await sharp(buffer)
      .rotate()
      .resize(256, 256, { fit: "cover" })
      .webp({ quality: 85 })
      .toBuffer();

    // Process 512x512
    const buffer512 = await sharp(buffer)
      .rotate()
      .resize(512, 512, { fit: "cover" })
      .webp({ quality: 90 })
      .toBuffer();

    // Write to all upload directories
    for (const dir of uploadsDirs) {
      try {
        fs.writeFileSync(path.join(dir, filename256), buffer256);
        fs.writeFileSync(path.join(dir, filename512), buffer512);
      } catch (e) {
        // Ignore if directory not writable
      }
    }

    const newVersion = (user.avatarVersion || 1) + 1;
    const avatarUrl = `/uploads/avatars/${filename512}`;

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        avatarUrl,
        avatarVersion: newVersion,
        image: avatarUrl,
      },
    });

    const publicProjection = getPublicUser({ ...updatedUser, profile: user.profile });

    // Emit socket update
    const io = req.app.get("io");
    if (io) {
      io.emit("user:updated", publicProjection);
    }

    return res.json({
      success: true,
      avatarUrl: `${avatarUrl}?v=${newVersion}`,
      avatarVersion: newVersion,
      publicProjection,
    });
  } catch (error) {
    console.error("Error processing avatar:", error);
    return res.status(500).json({ error: "Failed to upload and process avatar" });
  }
});

// 5. GET /api/user/public/:username (Public profile respecting privacy settings)
router.get("/public/:username", async (req: Request, res: Response) => {
  try {
    const { username } = req.params;
    const requesterEmail = getUserEmail(req);

    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        profile: true,
        achievements: { include: { achievement: true } },
        submissions: {
          where: { status: "ACCEPTED" },
          orderBy: { createdAt: "desc" },
          take: 50,
          include: {
            problem: {
              select: {
                id: true,
                title: true,
                slug: true,
                difficulty: true,
                category: true,
              },
            },
          },
        },
        battleParticipants: {
          orderBy: { joinedAt: "desc" },
          take: 20,
          include: {
            battle: {
              include: {
                problem: { select: { title: true, difficulty: true, slug: true } },
                participants: {
                  include: {
                    user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ error: `User @${username} was not found on CodeQuest.` });
    }

    const p = user.profile || ({} as any);
    const isOwner = user.email === requesterEmail;

    // Check privacy: If not public and requester is not owner
    if (!p.isPublic && !isOwner) {
      return res.json({
        isPrivate: true,
        id: user.id,
        username: user.username,
        displayName: user.displayName || p.displayName || user.username,
        avatarUrl: user.avatarUrl ? `${user.avatarUrl}?v=${user.avatarVersion}` : null,
        tier: p.currentRank || "BRONZE",
        rating: p.rating || 1200,
        message: "This profile is private.",
      });
    }

    // Generate 365-day activity heatmap data (daily solves + battles)
    const heatmap: Record<string, number> = {};
    for (const sub of user.submissions) {
      const dateKey = sub.createdAt.toISOString().split("T")[0];
      heatmap[dateKey] = (heatmap[dateKey] || 0) + 1;
    }
    for (const bp of user.battleParticipants) {
      const dt = bp.joinedAt || new Date();
      const dateKey = dt.toISOString().split("T")[0];
      heatmap[dateKey] = (heatmap[dateKey] || 0) + 1;
    }

    // Unique solved problems
    const solvedMap = new Map();
    for (const s of user.submissions) {
      if (s.problem && !solvedMap.has(s.problem.id)) {
        solvedMap.set(s.problem.id, {
          id: s.problem.id,
          title: s.problem.title,
          slug: s.problem.slug,
          difficulty: s.problem.difficulty,
          category: s.problem.category,
          solvedAt: s.createdAt,
        });
      }
    }
    const solvedProblems = Array.from(solvedMap.values());

    return res.json({
      isPrivate: false,
      user: getPublicUser(user),
      stats: {
        rating: p.rating || 1200,
        tier: p.currentRank || "BRONZE",
        xp: p.xp || 0,
        currentStreak: p.currentStreak || 0,
        longestStreak: p.longestStreak || 0,
        easySolved: p.easySolved || 0,
        mediumSolved: p.mediumSolved || 0,
        hardSolved: p.hardSolved || 0,
        totalSolved: solvedProblems.length,
        battlesPlayed: p.battlesPlayed || 0,
        battlesWon: p.battlesWon || 0,
        winRate: p.battlesPlayed > 0 ? Math.round((p.battlesWon / p.battlesPlayed) * 100) : 0,
      },
      solvedProblems,
      battleHistory: (user.battleParticipants || [])
        .filter((bp) => bp && bp.battle)
        .map((bp) => ({
          id: bp.id,
          battleId: bp.battleId,
          problem: bp.battle?.problem || { title: "1v1 Duel", difficulty: "MEDIUM", slug: "duel" },
          score: bp.score || 0,
          hasWon: bp.rank === 1,
          rank: bp.rank || null,
          ratingDelta: bp.rank === 1 ? 24 : -16,
          createdAt: bp.joinedAt || new Date().toISOString(),
          opponent: (bp.battle?.participants || [])
            .filter((p) => p && p.userId !== user.id && p.user)
            .map((p) => ({
              username: p.user.username,
              displayName: p.user.displayName || p.user.username,
              avatarUrl: p.user.avatarUrl || null,
            }))[0] || null,
        })),
      heatmap,
    });
  } catch (error) {
    console.error("Error fetching public profile:", error);
    return res.status(500).json({ error: "Failed to load public profile" });
  }
});

// 6. POST /api/user/reset-rating (Eligible rating reset)
router.post("/reset-rating", async (req: Request, res: Response) => {
  try {
    const userEmail = getUserEmail(req);
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: { profile: true },
    });

    if (!user || !user.profile) {
      return res.status(404).json({ error: "User or profile not found" });
    }

    const updatedProfile = await prisma.profile.update({
      where: { userId: user.id },
      data: {
        rating: 1200,
        currentRank: "BRONZE",
        battlesPlayed: 0,
        battlesWon: 0,
      },
    });

    const publicProjection = getPublicUser({ ...user, profile: updatedProfile });
    const io = req.app.get("io");
    if (io) io.emit("user:updated", publicProjection);

    return res.json({ success: true, profile: updatedProfile, publicProjection });
  } catch (error) {
    console.error("Error resetting rating:", error);
    return res.status(500).json({ error: "Failed to reset rating" });
  }
});

// 7. GET /api/user/export (Full data export)
router.get("/export", async (req: Request, res: Response) => {
  try {
    const userEmail = getUserEmail(req);
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: {
        profile: true,
        submissions: true,
        battleParticipants: true,
        achievements: { include: { achievement: true } },
        communityMembers: { include: { community: true } },
        studyPlanEnrollments: { include: { plan: true } },
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.setHeader("Content-Disposition", `attachment; filename="codequest-data-${user.username}.json"`);
    res.setHeader("Content-Type", "application/json");
    return res.send(JSON.stringify(user, null, 2));
  } catch (error) {
    console.error("Error exporting user data:", error);
    return res.status(500).json({ error: "Failed to export data" });
  }
});

// 8. DELETE /api/user/account (Account deletion)
router.delete("/account", async (req: Request, res: Response) => {
  try {
    const userEmail = getUserEmail(req);
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    await prisma.user.delete({
      where: { id: user.id },
    });

    return res.json({ success: true, message: "Account deleted permanently." });
  } catch (error) {
    console.error("Error deleting user account:", error);
    return res.status(500).json({ error: "Failed to delete account" });
  }
});

export default router;
