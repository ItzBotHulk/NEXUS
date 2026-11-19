import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

async function ensureDefaultCommunities() {
  const count = await prisma.community.count();
  if (count > 0) return;

  let demoUser = await prisma.user.findFirst({
    where: { email: "alex@nexus.dev" },
  });

  if (!demoUser) {
    demoUser = await prisma.user.create({
      data: {
        email: "alex@nexus.dev",
        username: "alex_coder",
        role: "USER",
      },
    });
  }

  const nexus = await prisma.community.create({
    data: {
      name: "CodeQuest Official",
      slug: "nexus-official",
      description: "Official community for CodeQuest competitors, challenge announcements, and developer discussions.",
      icon: "⚡",
      ownerId: demoUser.id,
      members: {
        create: {
          userId: demoUser.id,
          role: "OWNER",
        },
      },
      channels: {
        create: [
          { name: "general", type: "TEXT" },
          { name: "announcements", type: "TEXT" },
          { name: "coding-help", type: "TEXT" },
          { name: "Arena Lounge", type: "VOICE" },
          { name: "Dev Hub", type: "VOICE" },
        ],
      },
    },
    include: { channels: true },
  });

  const general = nexus.channels.find((c) => c.name === "general");
  if (general) {
    await prisma.message.createMany({
      data: [
        {
          channelId: general.id,
          userId: demoUser.id,
          content: "Welcome to CodeQuest Official! 🚀 Here you can coordinate 1v1 duels, share algorithm optimizations, and participate in hiring hackathons.",
        },
        {
          channelId: general.id,
          userId: demoUser.id,
          content: "Tip: Use markdown code blocks with syntax highlighting like ```ts\nconst fastMap = new Map();\n``` to share code solutions.",
        },
      ],
    });
  }

  await prisma.community.create({
    data: {
      name: "Algorithms Guild",
      slug: "algorithms-guild",
      description: "Deep dive into dynamic programming, graphs, segment trees, and competitive algorithmic mastery.",
      icon: "🧠",
      ownerId: demoUser.id,
      members: {
        create: {
          userId: demoUser.id,
          role: "OWNER",
        },
      },
      channels: {
        create: [
          { name: "dp-masters", type: "TEXT" },
          { name: "graph-theory", type: "TEXT" },
          { name: "leetcode-daily", type: "TEXT" },
          { name: "Algorithm Room", type: "VOICE" },
        ],
      },
    },
  });

  await prisma.community.create({
    data: {
      name: "FAANG Interview Prep",
      slug: "faang-interview-prep",
      description: "Mock technical interviews, system design breakdowns, and resume reviews for top tech companies.",
      icon: "🎯",
      ownerId: demoUser.id,
      members: {
        create: {
          userId: demoUser.id,
          role: "OWNER",
        },
      },
      channels: {
        create: [
          { name: "mock-interviews", type: "TEXT" },
          { name: "system-design", type: "TEXT" },
          { name: "resume-review", type: "TEXT" },
          { name: "Live Mock Room", type: "VOICE" },
        ],
      },
    },
  });
}

// GET /api/communities
export async function GET(req: NextRequest) {
  try {
    await ensureDefaultCommunities();
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    const communities = await prisma.community.findMany({
      where: {
        slug: { not: "nexus-direct-messages" },
      },
      include: {
        _count: {
          select: { members: true, channels: true },
        },
        channels: {
          select: { id: true, name: true, type: true },
        },
        members: userId
          ? {
              where: { userId },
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

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("GET /api/communities error:", error);
    return NextResponse.json({ error: "Failed to load communities" }, { status: 500 });
  }
}

// POST /api/communities - Create community
const createSchema = z.object({
  name: z.string().min(2).max(50),
  slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/i),
  description: z.string().max(300).optional(),
  icon: z.string().max(10).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as { id?: string })?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validation = createSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const { name, slug, description, icon } = validation.data;
    const lowerSlug = slug.toLowerCase();

    const existing = await prisma.community.findUnique({ where: { slug: lowerSlug } });
    if (existing) {
      return NextResponse.json({ error: "Community slug already exists" }, { status: 409 });
    }

    const newCommunity = await prisma.community.create({
      data: {
        name,
        slug: lowerSlug,
        description,
        icon: icon || "⚡",
        ownerId: userId,
        members: {
          create: {
            userId,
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

    return NextResponse.json(newCommunity, { status: 201 });
  } catch (error) {
    console.error("POST /api/communities error:", error);
    return NextResponse.json({ error: "Failed to create community" }, { status: 500 });
  }
}
