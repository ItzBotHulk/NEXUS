import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkAndUnlockAchievements } from "@/lib/achievements";
import { z } from "zod";

// GET /api/friends
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. Accepted friendships
    const acceptedFriendships = await prisma.friendship.findMany({
      where: {
        status: "ACCEPTED",
        OR: [{ requesterId: userId }, { addresseeId: userId }],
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
      const friendUser = f.requesterId === userId ? f.addressee : f.requester;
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

    // 2. Incoming pending requests
    const pendingReceived = await prisma.friendship.findMany({
      where: {
        addresseeId: userId,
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

    // 3. Outgoing pending requests
    const pendingSent = await prisma.friendship.findMany({
      where: {
        requesterId: userId,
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

    return NextResponse.json({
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
    return NextResponse.json({ error: "Failed to load friends" }, { status: 500 });
  }
}

// POST /api/friends (REQUEST, ACCEPT, DECLINE)
const actionSchema = z.object({
  action: z.enum(["REQUEST", "ACCEPT", "DECLINE"]),
  targetUsername: z.string().optional(),
  targetUserId: z.string().optional(),
  friendshipId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;
    const currentUsername = session?.user?.name || "Developer";

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = actionSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const { action, targetUsername, targetUserId, friendshipId } = validation.data;

    // 1. REQUEST
    if (action === "REQUEST") {
      let target = null;
      if (targetUserId) {
        target = await prisma.user.findUnique({ where: { id: targetUserId } });
      } else if (targetUsername) {
        target = await prisma.user.findUnique({ where: { username: targetUsername.trim() } });
      }

      if (!target) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      if (target.id === userId) {
        return NextResponse.json({ error: "You cannot add yourself as a friend" }, { status: 400 });
      }

      const existing = await prisma.friendship.findFirst({
        where: {
          OR: [
            { requesterId: userId, addresseeId: target.id },
            { requesterId: target.id, addresseeId: userId },
          ],
        },
      });

      if (existing) {
        if (existing.status === "ACCEPTED") {
          return NextResponse.json({ error: "Already friends" }, { status: 400 });
        }
        return NextResponse.json({ error: "Friend request is already pending" }, { status: 400 });
      }

      const friendship = await prisma.friendship.create({
        data: {
          requesterId: userId,
          addresseeId: target.id,
          status: "PENDING",
        },
      });

      await prisma.notification.create({
        data: {
          userId: target.id,
          title: "New Friend Request",
          message: `${currentUsername} sent you a friend request.`,
          type: "INFO",
          link: "/friends",
        },
      });

      return NextResponse.json({ success: true, friendship }, { status: 201 });
    }

    // 2. ACCEPT
    if (action === "ACCEPT") {
      if (!friendshipId) {
        return NextResponse.json({ error: "friendshipId required" }, { status: 400 });
      }

      const friendship = await prisma.friendship.findUnique({
        where: { id: friendshipId },
      });

      if (!friendship || friendship.addresseeId !== userId) {
        return NextResponse.json({ error: "Friend request not found" }, { status: 404 });
      }

      const updated = await prisma.friendship.update({
        where: { id: friendshipId },
        data: { status: "ACCEPTED" },
      });

      await prisma.notification.create({
        data: {
          userId: friendship.requesterId,
          title: "Friend Request Accepted",
          message: `${currentUsername} accepted your friend request!`,
          type: "SUCCESS",
          link: "/friends",
        },
      });

      // Check achievements
      await checkAndUnlockAchievements(userId);
      await checkAndUnlockAchievements(friendship.requesterId);

      return NextResponse.json({ success: true, friendship: updated });
    }

    // 3. DECLINE
    if (action === "DECLINE") {
      if (!friendshipId) {
        return NextResponse.json({ error: "friendshipId required" }, { status: 400 });
      }

      await prisma.friendship.deleteMany({
        where: {
          id: friendshipId,
          addresseeId: userId,
        },
      });

      return NextResponse.json({ success: true, message: "Friend request declined" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/friends error:", error);
    return NextResponse.json({ error: "Action failed" }, { status: 500 });
  }
}

// DELETE /api/friends - Remove a friend
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const friendId = searchParams.get("friendId");

    if (!friendId) {
      return NextResponse.json({ error: "friendId is required" }, { status: 400 });
    }

    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { requesterId: userId, addresseeId: friendId },
          { requesterId: friendId, addresseeId: userId },
        ],
      },
    });

    return NextResponse.json({ success: true, message: "Friend removed" });
  } catch (error) {
    console.error("DELETE /api/friends error:", error);
    return NextResponse.json({ error: "Failed to remove friend" }, { status: 500 });
  }
}
