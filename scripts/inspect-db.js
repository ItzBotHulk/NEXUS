const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      username: true,
      role: true,
      displayName: true,
      company: {
        select: { id: true, name: true, planTier: true, challengeCredits: true }
      }
    }
  });
  console.log("Found", users.length, "users:");
  console.log(JSON.stringify(users, null, 2));
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
