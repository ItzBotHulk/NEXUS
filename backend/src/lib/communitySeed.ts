import { prisma } from "./prisma.js";

export async function ensureDefaultCommunities() {
  try {
    const existingCount = await prisma.community.count();
    if (existingCount > 0) return;

    // Find demo user or create one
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

    // 1. CodeQuest Official
    const nexusOfficial = await prisma.community.create({
      data: {
        name: "CodeQuest Official",
        slug: "codequest-official",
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
            { name: "announcements", type: "TEXT" },
            { name: "general", type: "TEXT" },
            { name: "coding-help", type: "TEXT" },
            { name: "Arena Lounge", type: "VOICE" },
            { name: "Dev Hub", type: "VOICE" },
          ],
        },
      },
      include: { channels: true },
    });

    const generalChannel = nexusOfficial.channels.find((c) => c.name === "general");
    if (generalChannel) {
      await prisma.message.createMany({
        data: [
          {
            channelId: generalChannel.id,
            userId: demoUser.id,
            content: "Welcome to CodeQuest Official! 🚀 Here you can coordinate 1v1 duels, share algorithm optimizations, and participate in hiring hackathons.",
          },
          {
            channelId: generalChannel.id,
            userId: demoUser.id,
            content: "Tip: Use markdown like ```ts\nconst fastMap = new Map();\n``` to share code solutions with full syntax highlighting.",
          },
        ],
      });
    }

    // 2. Algorithms Guild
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

    // 3. FAANG Interview Prep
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

    console.log("✅ Seeded default communities and channels successfully");
  } catch (error) {
    console.error("Failed to seed default communities:", error);
  }
}
