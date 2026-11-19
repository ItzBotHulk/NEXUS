const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const problems = await prisma.problem.findMany({
    include: { testCases: true },
  });
  console.log(`Found ${problems.length} problems:`);
  for (const p of problems) {
    console.log(`- [${p.slug}] "${p.title}" (${p.difficulty}): ${p.testCases.length} test cases`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
