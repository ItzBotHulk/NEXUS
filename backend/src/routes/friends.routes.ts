import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { checkAndUnlockAchievements } from "../lib/achievements.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "nexus-super-secret-key-change-in-prod";

async function getAuthUser(req: Request) {
  const authHeader = req.headers.authorization;
  let userEmail = "alex@nexus.dev";

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.email) userEmail = decoded.email;
    } catch {}
  } else if (req.query.email) {
    userEmail = String(req.query.email);
  }

  return await prisma.user.findUnique({
    where: { email: userEmail },
    include: { profile: true },
  });
}

// GET /api/friends - List all accepted friends & pending requests
router.get("/", async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    // 1. Accepted friendships (either requester or addressee)
    const acceptedFriendships = await prisma.friendship.findMany({
      where: {
        status: "ACCEPTED",
        OR: [{ requesterId: user.id }, { addresseeId: user.id }],
      },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            image: true,
            profile: { select: { currentRank: true, rating: true, xp: true } },
          },
        },
        addressee: {
          select: {
            id: true,
            username: true,
            image: true,
            profile: { select: { currentRank: true, rating: true, xp: true } },
          },
        },
      },
    });

    const friends = acceptedFriendships.map((f) => {
      const friendUser = f.requesterId === user.id ? f.addressee : f.requester;
      return {
        friendshipId: f.id,
        id: friendUser.id,
        username: friendUser.username,
        image: friendUser.image,
        currentRank: friendUser.profile?.currentRank || "BRONZE",
        rating: friendUser.profile?.rating || 1200,
        xp: friendUser.profile?.xp || 0,
        since: f.createdAt,
      };
    });

    // 2. Pending requests received
    const pendingReceived = await prisma.friendship.findMany({
      where: {
        addresseeId: user.id,
        status: "PENDING",
      },
      include: {
        requester: {
          select: {
            id: true,
            username: true,
            image: true,
            profile: { select: { currentRank: true, rating: true } },
          },
        },
      },
    });

    // 3. Pending requests sent
    const pendingSent = await prisma.friendship.findMany({
      where: {
        requesterId: user.id,
        status: "PENDING",
      },
      include: {
        addressee: {
          select: {
            id: true,
            username: true,
            image: true,
            profile: { select: { currentRank: true, rating: true } },
          },
        },
      },
    });

    return res.json({
      friends,
      pendingReceived: pendingReceived.map((p) => ({
        friendshipId: p.id,
        user: p.requester,
        createdAt: p.createdAt,
      })),
      pendingSent: pendingSent.map((p) => ({
        friendshipId: p.id,
        user: p.addressee,
        createdAt: p.createdAt,
      })),
    });
  } catch (error) {
    console.error("GET /api/friends error:", error);
    return res.status(500).json({ error: "Failed to fetch friends" });
  }
});

// POST /api/friends/request - Send a friend request
router.post("/request", async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { targetUsername, targetUserId } = req.body;
    let target = null;

    if (targetUserId) {
      target = await prisma.user.findUnique({ where: { id: targetUserId } });
    } else if (targetUsername) {
      target = await prisma.user.findUnique({ where: { username: targetUsername.trim() } });
    }

    if (!target) {
      return res.status(404).json({ error: "User not found" });
    }

    if (target.id === user.id) {
      return res.status(400).json({ error: "You cannot send a friend request to yourself" });
    }

    // Check if friendship already exists
    const existing = await prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId: user.id, addresseeId: target.id },
          { requesterId: target.id, addresseeId: user.id },
        ],
      },
    });

    if (existing) {
      if (existing.status === "ACCEPTED") {
        return res.status(400).json({ error: "Already friends" });
      }
      if (existing.status === "PENDING") {
        return res.status(400).json({ error: "Friend request is already pending" });
      }
    }

    const friendship = await prisma.friendship.create({
      data: {
        requesterId: user.id,
        addresseeId: target.id,
        status: "PENDING",
      },
    });

    // Notify recipient
    await prisma.notification.create({
      data: {
        userId: target.id,
        title: "New Friend Request",
        message: `${user.username} sent you a friend request.`,
        type: "INFO",
        link: "/friends",
      },
    });

    return res.status(201).json({ success: true, friendship });
  } catch (error) {
    console.error("POST /api/friends/request error:", error);
    return res.status(500).json({ error: "Failed to send friend request" });
  }
});

// POST /api/friends/accept - Accept friend request
router.post("/accept", async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { friendshipId } = req.body;
    const friendship = await prisma.friendship.findUnique({
      where: { id: friendshipId },
      include: { requester: true },
    });

    if (!friendship || friendship.addresseeId !== user.id) {
      return res.status(404).json({ error: "Friend request not found" });
    }

    const updated = await prisma.friendship.update({
      where: { id: friendshipId },
      data: { status: "ACCEPTED" },
    });

    // Notify requester
    await prisma.notification.create({
      data: {
        userId: friendship.requesterId,
        title: "Friend Request Accepted",
        message: `${user.username} accepted your friend request!`,
        type: "SUCCESS",
        link: "/friends",
      },
    });

    // Check Pair Pro achievement for both users
    await checkAndUnlockAchievements(user.id);
    await checkAndUnlockAchievements(friendship.requesterId);

    return res.json({ success: true, friendship: updated });
  } catch (error) {
    console.error("POST /api/friends/accept error:", error);
    return res.status(500).json({ error: "Failed to accept friend request" });
  }
});

// POST /api/friends/decline - Decline friend request
router.post("/decline", async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { friendshipId } = req.body;
    await prisma.friendship.deleteMany({
      where: {
        id: friendshipId,
        addresseeId: user.id,
      },
    });

    return res.json({ success: true, message: "Friend request declined" });
  } catch (error) {
    console.error("POST /api/friends/decline error:", error);
    return res.status(500).json({ error: "Failed to decline friend request" });
  }
});

// DELETE /api/friends/:friendId - Remove friend
router.delete("/:friendId", async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const { friendId } = req.params;

    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { requesterId: user.id, addresseeId: friendId },
          { requesterId: friendId, addresseeId: user.id },
        ],
      },
    });

    return res.json({ success: true, message: "Friend removed" });
  } catch (error) {
    console.error("DELETE /api/friends error:", error);
    return res.status(500).json({ error: "Failed to remove friend" });
  }
});

export default router;
