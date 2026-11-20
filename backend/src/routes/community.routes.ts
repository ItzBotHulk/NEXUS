import { Router, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { ensureDefaultCommunities } from "../lib/communitySeed.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "nexus_super_secret_jwt_key_32bytes_min_length_12345";

// Profanity list for basic censorship
const PROFANITY_WORDS = ["badword1", "badword2", "spamlink", "scam"];
export function cleanProfanity(text: string): string {
  let cleaned = text;
  for (const word of PROFANITY_WORDS) {
    const reg = new RegExp(word, "gi");
    cleaned = cleaned.replace(reg, "*".repeat(word.length));
  }
  return cleaned;
}

// In-memory spam rate limiter (user ID -> timestamps)
const userMessageTimestamps = new Map<string, number[]>();
export function isSpamming(userId: string): boolean {
  const now = Date.now();
  const timestamps = userMessageTimestamps.get(userId) || [];
  // Keep timestamps in the last 3 seconds
  const recent = timestamps.filter((t) => now - t < 3000);
  if (recent.length >= 5) {
    return true; // More than 5 messages in 3 seconds
  }
  recent.push(now);
  userMessageTimestamps.set(userId, recent);
  return false;
}

// Helper to authenticate user
async function getAuthUser(req: Request) {
  const authHeader = req.headers.authorization;
  let userEmail = "alex@nexus.dev";

  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      const token = authHeader.split(" ")[1];
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      if (decoded?.email) userEmail = decoded.email;
    } catch {
      // fallback
    }
  } else if (req.query.email) {
    userEmail = String(req.query.email);
  }

  const user = await prisma.user.findUnique({
    where: { email: userEmail },
    include: { profile: true },
  });

  return user;
}

// GET /api/communities - List all communities
router.get("/", async (req: Request, res: Response) => {
  try {
    await ensureDefaultCommunities();
    const user = await getAuthUser(req);

    const communities = await prisma.community.findMany({
      include: {
        _count: {
          select: { members: true, channels: true },
        },
        channels: {
          select: { id: true, name: true, type: true },
        },
        members: user
          ? {
              where: { userId: user.id },
              select: { role: true },
            }
          : false,
      },
      orderBy: { createdAt: "asc" },
    });

    const formatted = communities.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      icon: c.icon || "⚡",
      memberCount: c._count.members,
      channelCount: c._count.channels,
      channels: c.channels,
      userRole: c.members?.[0]?.role || null,
      isJoined: !!c.members?.[0],
    }));

    return res.json(formatted);
  } catch (error) {
    console.error("Error fetching communities:", error);
    return res.status(500).json({ error: "Failed to fetch communities" });
  }
});

// POST /api/communities - Create a new community
const createCommunitySchema = z.object({
  name: z.string().min(2).max(50),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/i, "Slug must contain only alphanumeric characters and hyphens"),
  description: z.string().max(300).optional(),
  icon: z.string().max(10).optional(),
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const validation = createCommunitySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.flatten() });
    }

    const { name, slug, description, icon } = validation.data;
    const lowerSlug = slug.toLowerCase();

    // Check slug uniqueness
    const existing = await prisma.community.findUnique({
      where: { slug: lowerSlug },
    });
    if (existing) {
      return res.status(409).json({ error: "A community with this slug already exists" });
    }

    const newCommunity = await prisma.community.create({
      data: {
        name,
        slug: lowerSlug,
        description,
        icon: icon || "⚡",
        ownerId: user.id,
        members: {
          create: {
            userId: user.id,
            role: "OWNER",
          },
        },
        channels: {
          create: [
            { name: "general", type: "TEXT" },
            { name: "announcements", type: "TEXT" },
            { name: "voice-lounge", type: "VOICE" },
          ],
        },
      },
      include: {
        channels: true,
        members: true,
      },
    });

    return res.status(201).json(newCommunity);
  } catch (error) {
    console.error("Error creating community:", error);
    return res.status(500).json({ error: "Failed to create community" });
  }
});

// GET /api/communities/:slug - Get community detail
router.get("/:slug", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const user = await getAuthUser(req);

    const community = await prisma.community.findUnique({
      where: { slug },
      include: {
        channels: {
          orderBy: { createdAt: "asc" },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                image: true,
                profile: {
                  select: { currentRank: true, rating: true },
                },
              },
            },
          },
        },
        owner: {
          select: { id: true, username: true },
        },
      },
    });

    if (!community) {
      return res.status(404).json({ error: "Community not found" });
    }

    const currentMember = user ? community.members.find((m) => m.userId === user.id) : null;

    return res.json({
      ...community,
      currentUserRole: currentMember?.role || null,
      isJoined: !!currentMember,
    });
  } catch (error) {
    console.error("Error fetching community:", error);
    return res.status(500).json({ error: "Failed to fetch community" });
  }
});

// POST /api/communities/:slug/join - Join community
router.post("/:slug/join", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const cleanSlug = slug.toLowerCase().trim().replace(/^#/, "");
    const community = await prisma.community.findFirst({
      where: {
        OR: [
          { slug: cleanSlug },
          { id: cleanSlug },
          ...(cleanSlug === "codequest-official" || cleanSlug === "codequest" ? [{ slug: "nexus-official" }] : []),
          ...(cleanSlug === "nexus-official" ? [{ slug: "codequest-official" }] : []),
        ],
      },
      include: { channels: true },
    });

    if (!community) return res.status(404).json({ error: "Community not found" });

    const existingMember = await prisma.communityMember.findUnique({
      where: {
        communityId_userId: {
          communityId: community.id,
          userId: user.id,
        },
      },
    });

    const firstChannel = community.channels.find((ch) => ch.type === "TEXT") || community.channels[0];

    if (existingMember) {
      return res.json({
        message: "Already a member",
        role: existingMember.role,
        communityId: community.id,
        slug: community.slug,
        channelId: firstChannel?.id || "general",
      });
    }

    const member = await prisma.communityMember.create({
      data: {
        communityId: community.id,
        userId: user.id,
        role: "MEMBER",
      },
    });

    return res.status(201).json({
      ...member,
      communityId: community.id,
      slug: community.slug,
      channelId: firstChannel?.id || "general",
    });
  } catch (error) {
    console.error("Error joining community:", error);
    return res.status(500).json({ error: "Failed to join community" });
  }
});

// POST /api/communities/:slug/channels - Create channel (TEXT or VOICE)
const createChannelSchema = z.object({
  name: z.string().min(2).max(40).regex(/^[a-z0-9-_ ]+$/i, "Channel name contains invalid characters"),
  type: z.enum(["TEXT", "VOICE"]).default("TEXT"),
});

router.post("/:slug/channels", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const community = await prisma.community.findUnique({
      where: { slug },
      include: { members: true },
    });
    if (!community) return res.status(404).json({ error: "Community not found" });

    const member = community.members.find((m) => m.userId === user.id);
    if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
      return res.status(403).json({ error: "Only server owners or admins can create channels" });
    }

    const validation = createChannelSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.flatten() });
    }

    const newChannel = await prisma.channel.create({
      data: {
        communityId: community.id,
        name: validation.data.name.trim().toLowerCase().replace(/\s+/g, "-"),
        type: validation.data.type,
      },
    });

    return res.status(201).json(newChannel);
  } catch (error) {
    console.error("Error creating channel:", error);
    return res.status(500).json({ error: "Failed to create channel" });
  }
});

// DELETE /api/communities/:slug/channels/:channelId - Delete channel
router.delete("/:slug/channels/:channelId", async (req: Request, res: Response) => {
  try {
    const { slug, channelId } = req.params;
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const community = await prisma.community.findUnique({
      where: { slug },
      include: { members: true, channels: true },
    });
    if (!community) return res.status(404).json({ error: "Community not found" });

    const member = community.members.find((m) => m.userId === user.id);
    if (!member || (member.role !== "OWNER" && member.role !== "ADMIN")) {
      return res.status(403).json({ error: "Only server owners or admins can delete channels" });
    }

    if (community.channels.length <= 1) {
      return res.status(400).json({ error: "Cannot delete the last remaining channel in a community" });
    }

    await prisma.channel.delete({
      where: { id: channelId },
    });

    return res.json({ success: true, deletedChannelId: channelId });
  } catch (error) {
    console.error("Error deleting channel:", error);
    return res.status(500).json({ error: "Failed to delete channel" });
  }
});

// GET /api/communities/:slug/messages - Cursor-paginated message history
router.get("/:slug/messages", async (req: Request, res: Response) => {
  try {
    const { channelId, cursor, limit = "40" } = req.query;
    if (!channelId || typeof channelId !== "string") {
      return res.status(400).json({ error: "channelId is required" });
    }

    const take = Math.min(parseInt(limit as string, 10) || 40, 100);

    const messages = await prisma.message.findMany({
      where: { channelId },
      take: take + 1,
      ...(cursor
        ? {
            cursor: { id: String(cursor) },
            skip: 1,
          }
        : {}),
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            image: true,
            profile: {
              select: { currentRank: true, rating: true },
            },
          },
        },
      },
    });

    let nextCursor: string | null = null;
    if (messages.length > take) {
      const nextItem = messages.pop();
      nextCursor = nextItem?.id || null;
    }

    // Return in chronological order (oldest -> newest for chat timeline)
    return res.json({
      messages: messages.reverse(),
      nextCursor,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// POST /api/communities/:slug/moderation - Mute, kick, or change role
const moderationSchema = z.object({
  targetUserId: z.string(),
  action: z.enum(["KICK", "PROMOTE_ADMIN", "DEMOTE_MEMBER", "MUTE"]),
});

router.post("/:slug/moderation", async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    const community = await prisma.community.findUnique({
      where: { slug },
      include: { members: true },
    });
    if (!community) return res.status(404).json({ error: "Community not found" });

    const currentMember = community.members.find((m) => m.userId === user.id);
    if (!currentMember || (currentMember.role !== "OWNER" && currentMember.role !== "ADMIN")) {
      return res.status(403).json({ error: "Moderator permissions required" });
    }

    const validation = moderationSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.flatten() });
    }

    const { targetUserId, action } = validation.data;
    const targetMember = community.members.find((m) => m.userId === targetUserId);
    if (!targetMember) {
      return res.status(404).json({ error: "Target member not found in community" });
    }

    if (action === "KICK") {
      if (targetMember.role === "OWNER") {
        return res.status(400).json({ error: "Cannot kick server owner" });
      }
      await prisma.communityMember.delete({
        where: { id: targetMember.id },
      });
      return res.json({ success: true, message: "Member kicked" });
    }

    if (action === "PROMOTE_ADMIN" && currentMember.role === "OWNER") {
      await prisma.communityMember.update({
        where: { id: targetMember.id },
        data: { role: "ADMIN" },
      });
      return res.json({ success: true, message: "Member promoted to Admin" });
    }

    if (action === "DEMOTE_MEMBER" && currentMember.role === "OWNER") {
      await prisma.communityMember.update({
        where: { id: targetMember.id },
        data: { role: "MEMBER" },
      });
      return res.json({ success: true, message: "Admin demoted to Member" });
    }

    return res.json({ success: true, action });
  } catch (error) {
    console.error("Error in moderation:", error);
    return res.status(500).json({ error: "Moderation action failed" });
  }
});

// GET /api/communities/dm/:friendId - Get or create a 1v1 DM channel
router.get("/dm/:friendId", async (req: Request, res: Response) => {
  try {
    const { friendId } = req.params;
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: "Unauthorized" });

    // Look for DM virtual community or create it
    let dmCommunity = await prisma.community.findUnique({
      where: { slug: "nexus-direct-messages" },
    });

    if (!dmCommunity) {
      dmCommunity = await prisma.community.create({
        data: {
          name: "Direct Messages",
          slug: "nexus-direct-messages",
          description: "Private 1-on-1 direct message channels",
          ownerId: user.id,
        },
      });
    }

    // Determine deterministic channel name
    const sortedIds = [user.id, friendId].sort();
    const channelName = `dm-${sortedIds[0].slice(0, 8)}-${sortedIds[1].slice(0, 8)}`;

    let dmChannel = await prisma.channel.findFirst({
      where: {
        communityId: dmCommunity.id,
        name: channelName,
      },
    });

    if (!dmChannel) {
      dmChannel = await prisma.channel.create({
        data: {
          communityId: dmCommunity.id,
          name: channelName,
          type: "TEXT",
        },
      });
    }

    return res.json({
      channel: dmChannel,
      communitySlug: dmCommunity.slug,
    });
  } catch (error) {
    console.error("Error fetching/creating DM channel:", error);
    return res.status(500).json({ error: "Failed to access direct message channel" });
  }
});

export default router;
