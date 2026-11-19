const path = require('path');
const { PrismaClient } = require('@prisma/client');

async function makeAdmin() {
  const target = process.argv[2] || 'alex@nexus.dev';
  const dbPaths = [
    'backend/prisma/dev.db',
    'frontend/prisma/dev.db',
    'prisma/dev.db',
  ];

  let anySuccess = false;

  for (const relativePath of dbPaths) {
    const fullPath = path.resolve(__dirname, '..', relativePath);
    try {
      const prisma = new PrismaClient({
        datasources: { db: { url: `file:${fullPath}` } },
      });

      const user = await prisma.user.findFirst({
        where: {
          OR: [{ email: target }, { username: target }],
        },
      });

      if (user) {
        const updated = await prisma.user.update({
          where: { id: user.id },
          data: { role: 'ADMIN' },
        });
        console.log(`[Success] Elevated ${updated.username} (${updated.email}) to role: ${updated.role} in ${relativePath}`);
        anySuccess = true;
      }
      await prisma.$disconnect();
    } catch (e) {
      // ignore missing files
    }
  }

  if (!anySuccess) {
    console.error(`[Error] User with email or username "${target}" not found.`);
    process.exit(1);
  }
}

makeAdmin().catch((err) => {
  console.error('[Error] Failed to elevate user to ADMIN:', err);
  process.exit(1);
});
