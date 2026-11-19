import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Checking and seeding Phase 1 communities...");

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

  // Update or create NEXUS Official
  const nexusOfficial = await prisma.community.upsert({
    where: { slug: "nexus-official" },
    update: {
      name: "NEXUS Official",
      description: "Official community for NEXUS competitors, challenge announcements, and developer discussions.",
      icon: "terminal",
      iconKey: "terminal",
    },
    create: {
      name: "NEXUS Official",
      slug: "nexus-official",
      description: "Official community for NEXUS competitors, challenge announcements, and developer discussions.",
      icon: "terminal",
      iconKey: "terminal",
      ownerId: demoUser.id,
      members: {
        create: {
          userId: demoUser.id,
          role: "OWNER",
        },
      },
      channels: {
        create: [
          { name: "announcements", type: "TEXT", topic: "Official NEXUS platform updates and patch notes." },
          { name: "general", type: "TEXT", topic: "General developer discussions and casual talk." },
          { name: "coding-help", type: "TEXT", topic: "Ask algorithm questions and share code snippets." },
          { name: "Arena Lounge", type: "VOICE" },
          { name: "Dev Hub", type: "VOICE" },
        ],
      },
    },
    include: { channels: true, members: true },
  });

  // Ensure demo user is member
  const isMember = nexusOfficial.members.some((m) => m.userId === demoUser.id);
  if (!isMember) {
    await prisma.communityMember.create({
      data: {
        communityId: nexusOfficial.id,
        userId: demoUser.id,
        role: "OWNER",
      },
    });
  }

  // Ensure standard channels exist
  const existingChannelNames = nexusOfficial.channels.map((c) => c.name);
  const requiredChannels = [
    { name: "announcements", type: "TEXT", topic: "Official platform updates and patch notes." },
    { name: "general", type: "TEXT", topic: "General developer discussions and casual talk." },
    { name: "coding-help", type: "TEXT", topic: "Ask algorithm questions and share code snippets." },
    { name: "Arena Lounge", type: "VOICE" },
    { name: "Dev Hub", type: "VOICE" },
  ];

  for (const ch of requiredChannels) {
    if (!existingChannelNames.includes(ch.name)) {
      await prisma.channel.create({
        data: {
          communityId: nexusOfficial.id,
          name: ch.name,
          type: ch.type,
          topic: ch.topic,
        },
      });
    }
  }

  // Ensure Algorithms Guild
  await prisma.community.upsert({
    where: { slug: "algorithms-guild" },
    update: {
      name: "Algorithms Guild",
      description: "Deep dive into dynamic programming, graphs, and competitive mastery.",
      icon: "cpu",
      iconKey: "cpu",
    },
    create: {
      name: "Algorithms Guild",
      slug: "algorithms-guild",
      description: "Deep dive into dynamic programming, graphs, and competitive mastery.",
      icon: "cpu",
      iconKey: "cpu",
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

  // Ensure FAANG Interview Prep
  await prisma.community.upsert({
    where: { slug: "faang-interview-prep" },
    update: {
      name: "FAANG Interview Prep",
      description: "Mock technical interviews, system design breakdowns, and resume reviews.",
      icon: "target",
      iconKey: "target",
    },
    create: {
      name: "FAANG Interview Prep",
      slug: "faang-interview-prep",
      description: "Mock technical interviews, system design breakdowns, and resume reviews.",
      icon: "target",
      iconKey: "target",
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
          { name: "Interview Lounge", type: "VOICE" },
        ],
      },
    },
  });

  // Ensure sample welcome messages in #general of NEXUS Official
  const generalCh = await prisma.channel.findFirst({
    where: { communityId: nexusOfficial.id, name: "general" },
  });

  if (generalCh) {
    const msgCount = await prisma.message.count({ where: { channelId: generalCh.id } });
    if (msgCount === 0) {
      await prisma.message.createMany({
        data: [
          {
            channelId: generalCh.id,
            userId: demoUser.id,
            content: "Welcome to NEXUS Official! Coordinate 1v1 duels, share algorithm optimizations, and participate in hiring hackathons.",
          },
          {
            channelId: generalCh.id,
            userId: demoUser.id,
            content: "Tip: Use markdown to share code snippets with full syntax highlighting.",
          },
        ],
      });
    }
  }

  console.log("Phase 1 communities seeded and cleaned successfully.");
}

main()
  .catch((e) => {
    console.error("Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
