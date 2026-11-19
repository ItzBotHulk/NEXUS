import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { z } from "zod";

const LIVEKIT_URL = process.env.LIVEKIT_URL || "wss://nexus-dev.livekit.cloud";
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || "devkey";
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || "secret_32bytes_nexus_voice_call_dev_123456";

const tokenSchema = z.object({
  roomName: z.string().min(2).max(100),
  roomType: z.enum(["COMMUNITY_VOICE", "BATTLE_VOICE", "DM_VOICE"]).default("COMMUNITY_VOICE"),
  communitySlug: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string; name?: string; email?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = tokenSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const { roomName, roomType, communitySlug } = validation.data;

    // Check community membership if community voice
    if (roomType === "COMMUNITY_VOICE" && communitySlug) {
      const comm = await prisma.community.findUnique({
        where: { slug: communitySlug },
        include: { members: true },
      });

      if (!comm) {
        return NextResponse.json({ error: "Community not found" }, { status: 404 });
      }

      const isMember = comm.members.some((m) => m.userId === user.id);
      if (!isMember) {
        await prisma.communityMember.create({
          data: {
            communityId: comm.id,
            userId: user.id,
            role: "MEMBER",
          },
        });
      }
    }

    const now = Math.floor(Date.now() / 1000);
    const token = jwt.sign(
      {
        iss: LIVEKIT_API_KEY,
        sub: user.id,
        name: user.name || "CodeQuest Competitor",
        video: {
          room: roomName,
          roomJoin: true,
          canPublish: true,
          canSubscribe: true,
          canPublishData: true,
        },
        iat: now,
        nbf: now - 5,
        exp: now + 3600 * 2, // 2h
      },
      LIVEKIT_API_SECRET,
      { algorithm: "HS256" }
    );

    return NextResponse.json({
      token,
      url: LIVEKIT_URL,
      identity: user.id,
      username: user.name || "CodeQuest Competitor",
      roomName,
    });
  } catch (error) {
    console.error("Voice token generation error:", error);
    return NextResponse.json({ error: "Failed to generate voice token" }, { status: 500 });
  }
}
