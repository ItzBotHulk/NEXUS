const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');
const { randomUUID } = require('crypto');

const dbPath = path.resolve(__dirname, '..', 'backend', 'prisma', 'dev.db');
const prisma = new PrismaClient({
  datasources: { db: { url: `file:${dbPath}` } },
});

async function seedStudyPlans() {
  console.log('[Seed] Seeding Study Plans & Roadmaps...');

  const filePath = path.join(__dirname, '..', 'data', 'study-plans', 'core-dsa-foundations.json');
  if (!fs.existsSync(filePath)) {
    console.error(`[Error] Roadmap file not found at ${filePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw);

  console.log(`[Seed] Processing roadmap: "${data.title}" (${data.slug})...`);

  // Verify all problem slugs exist
  const slugs = [];
  data.stages.forEach((stage) => {
    stage.items.forEach((item) => {
      if (item.type === 'PROBLEM' && item.problemSlug) {
        slugs.push(item.problemSlug);
      }
    });
  });

  const existingProblems = await prisma.problem.findMany({
    where: { slug: { in: slugs } },
    select: { slug: true },
  });
  const foundSlugs = new Set(existingProblems.map((p) => p.slug));

  const missing = slugs.filter((s) => !foundSlugs.has(s));
  if (missing.length > 0) {
    console.error(`[Error] Missing problem slugs in database:`, missing);
    process.exit(1);
  }

  // Create or update plan in a transaction
  const plan = await prisma.$transaction(async (tx) => {
    // 1. Tags
    const tagRecords = await Promise.all(
      data.tags.map((tagName) =>
        tx.planTag.upsert({
          where: { name: tagName },
          update: {},
          create: { name: tagName },
        })
      )
    );

    // 2. Study Plan
    const saved = await tx.studyPlan.upsert({
      where: { slug: data.slug },
      update: {
        title: data.title,
        shortDesc: data.shortDesc,
        goal: data.goal,
        level: data.level,
        estimatedHours: data.estimatedHours,
        coverIcon: data.coverIcon,
        status: 'PUBLISHED',
      },
      create: {
        slug: data.slug,
        title: data.title,
        shortDesc: data.shortDesc,
        goal: data.goal,
        level: data.level,
        estimatedHours: data.estimatedHours,
        coverIcon: data.coverIcon,
        status: 'PUBLISHED',
        version: 1,
      },
    });

    // 3. Connect tags
    await tx.studyPlanTag.deleteMany({ where: { planId: saved.id } });
    await tx.studyPlanTag.createMany({
      data: tagRecords.map((t) => ({ planId: saved.id, tagId: t.id })),
    });

    // 4. Clear old stages/items to prevent duplicates on re-seed
    await tx.planStage.deleteMany({ where: { planId: saved.id } });

    // 5. Insert stages and items
    for (let sIdx = 0; sIdx < data.stages.length; sIdx++) {
      const stageData = data.stages[sIdx];
      const stage = await tx.planStage.create({
        data: {
          planId: saved.id,
          title: stageData.title,
          description: stageData.description || null,
          order: sIdx,
        },
      });

      for (let iIdx = 0; iIdx < stageData.items.length; iIdx++) {
        const itemData = stageData.items[iIdx];
        await tx.planItem.create({
          data: {
            stageId: stage.id,
            stableId: itemData.stableId || randomUUID(),
            type: itemData.type,
            title: itemData.title,
            estimatedMins: itemData.estimatedMins,
            order: iIdx,
            contentJson: itemData.contentJson || null,
            url: itemData.url || null,
            problemSlug: itemData.problemSlug || null,
            checkpointRule: itemData.checkpointRule || null,
          },
        });
      }
    }

    // 6. Connect to Official Community if exists
    const officialCommunity = await tx.community.findFirst({
      where: {
        OR: [{ slug: 'nexus-official' }, { slug: 'codequest-official' }],
      },
    });

    if (officialCommunity) {
      await tx.planCommunityLink.upsert({
        where: {
          planId_communityId: {
            planId: saved.id,
            communityId: officialCommunity.id,
          },
        },
        update: {},
        create: {
          planId: saved.id,
          communityId: officialCommunity.id,
        },
      });
    }

    // 7. Seed Plan Badge
    await tx.planBadge.deleteMany({ where: { planId: saved.id } });
    await tx.planBadge.create({
      data: {
        planId: saved.id,
        name: 'Foundations Master',
        description: 'Successfully completed the Core Data Structures & Algorithmic Foundations roadmap.',
        icon: 'Award',
      },
    });

    return saved;
  });

  console.log(`[Seed Success] Roadmap "${plan.title}" seeded successfully! ID: ${plan.id}`);
}

seedStudyPlans()
  .catch((err) => {
    console.error('[Error] Seeding failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
