const { PrismaClient } = require('@prisma/client');
const { encode } = require('next-auth/jwt');

async function inspect() {
  const prisma = new PrismaClient();
  const user = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  const token = await encode({
    token: { id: user.id, email: user.email, name: user.username, role: user.role, sub: user.id },
    secret: process.env.NEXTAUTH_SECRET || 'nexus_super_secret_jwt_key_32bytes_min_length_12345',
  });

  const resBrowse = await fetch('http://localhost:3000/communities', {
    headers: { Cookie: `next-auth.session-token=${token}` }
  });
  console.log('Browse status:', resBrowse.status);
  const textBrowse = await resBrowse.text();
  console.log('Browse html length:', textBrowse.length);

  const comm = await prisma.community.findFirst();
  const channel = await prisma.channel.findFirst({ where: { communityId: comm.id } });
  console.log('Testing comm:', comm.slug, 'channel:', channel.id);

  const resWorkspace = await fetch(`http://localhost:3000/communities/${comm.slug}/${channel.id}`, {
    headers: { Cookie: `next-auth.session-token=${token}` }
  });
  console.log('Workspace status:', resWorkspace.status);
  const textWorkspace = await resWorkspace.text();
  console.log('Workspace html length:', textWorkspace.length);
  if (resWorkspace.status !== 200) {
    console.log('Workspace content preview:', textWorkspace.slice(0, 500));
  }

  await prisma.$disconnect();
}

inspect().catch(console.error);
