import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "nexus-super-secret-key-change-in-prod";

const LIVEKIT_URL = process.env.LIVEKIT_URL || "wss://nexus-dev.livekit.cloud";
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || "devkey";
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || "secret_32bytes_nexus_voice_call_dev_123456";

// Helper to authenticate user
async function getAuthUser(req: Request) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (!decoded?.id && !decoded?.email) return null;

    return await prisma.user.findFirst({
      where: {
        OR: [
          ...(decoded.id ? [{ id: decoded.id }] : []),
          ...(decoded.email ? [{ email: decoded.email }] : []),
        ],
      },
      include: { profile: true },
    });
  } catch {
    return null;
  }
}

// Generate LiveKit compatible JWT access token
function generateLiveKitToken(identity: string, name: string, roomName: string) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: LIVEKIT_API_KEY,
    sub: identity,
    name: name,
    video: {
      room: roomName,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    },
    iat: now,
    nbf: now - 5,
    exp: now + 3600 * 2, // 2 hours
  };

  return jwt.sign(payload, LIVEKIT_API_SECRET, { algorithm: "HS256" });
}

const tokenRequestSchema = z.object({
  roomName: z.string().min(2).max(100),
  roomType: z.enum(["COMMUNITY_VOICE", "BATTLE_VOICE", "DM_VOICE"]).default("COMMUNITY_VOICE"),
  communitySlug: z.string().optional(),
});

// POST /api/voice/token - Generate short-lived voice access token
router.post("/token", async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const validation = tokenRequestSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.flatten() });
    }

    const { roomName, roomType, communitySlug } = validation.data;

    // Authorization verification
    if (roomType === "COMMUNITY_VOICE" && communitySlug) {
      const community = await prisma.community.findUnique({
        where: { slug: communitySlug },
        include: { members: true },
      });

      if (!community) {
        return res.status(404).json({ error: "Community not found" });
      }

      const isMember = community.members.some((m) => m.userId === user.id);
      if (!isMember) {
        // Auto-join public community if not already a member
        await prisma.communityMember.create({
          data: {
            communityId: community.id,
            userId: user.id,
            role: "MEMBER",
          },
        });
      }

      // Persist active VoiceRoom record
      const existingRoom = await prisma.voiceRoom.findFirst({
        where: { communityId: community.id, name: roomName },
      });
      if (!existingRoom) {
        await prisma.voiceRoom.create({
          data: {
            communityId: community.id,
            name: roomName,
            activeUsersCount: 1,
          },
        }).catch(() => {});
      }
    }

    const token = generateLiveKitToken(user.id, user.username, roomName);

    return res.json({
      token,
      url: LIVEKIT_URL,
      identity: user.id,
      username: user.username,
      roomName,
    });
  } catch (error) {
    console.error("Error generating voice token:", error);
    return res.status(500).json({ error: "Failed to generate voice token" });
  }
});

export default router;
