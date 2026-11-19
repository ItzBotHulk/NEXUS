const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  'frontend/src/app/(app)/friends/page.tsx',
  'src/app/(app)/friends/page.tsx',
  'frontend/src/app/(app)/profile/page.tsx',
  'src/app/(app)/profile/page.tsx',
  'frontend/src/app/(app)/search/page.tsx',
  'src/app/(app)/search/page.tsx',
  'frontend/src/app/(app)/settings/page.tsx',
  'src/app/(app)/settings/page.tsx',
  'frontend/src/app/(auth)/forgot-password/page.tsx',
  'src/app/(auth)/forgot-password/page.tsx',
  'frontend/src/app/api/auth/register/route.ts',
  'src/app/api/auth/register/route.ts',
  'frontend/src/app/api/communities/route.ts',
  'src/app/api/communities/route.ts',
  'frontend/src/app/api/company/challenges/[id]/register/route.ts',
  'src/app/api/company/challenges/[id]/register/route.ts',
  'frontend/src/app/api/notifications/route.ts',
  'src/app/api/notifications/route.ts',
  'frontend/src/app/api/user/profile/route.ts',
  'src/app/api/user/profile/route.ts',
  'frontend/src/app/api/voice/token/route.ts',
  'src/app/api/voice/token/route.ts',
  'frontend/src/app/company/challenges/create/page.tsx',
  'src/app/company/challenges/create/page.tsx',
  'frontend/src/app/company/profile/page.tsx',
  'src/app/company/profile/page.tsx',
  'frontend/src/app/opportunities/contest/[id]/page.tsx',
  'src/app/opportunities/contest/[id]/page.tsx',
  'frontend/src/app/u/[username]/page.tsx',
  'src/app/u/[username]/page.tsx',
  'frontend/src/components/providers/VoiceProvider.tsx',
  'src/components/providers/VoiceProvider.tsx',
  'frontend/src/components/shell/AppShell.tsx',
  'src/components/shell/AppShell.tsx',
  'frontend/src/components/shell/ChannelSidebar.tsx',
  'src/components/shell/ChannelSidebar.tsx',
  'frontend/src/components/shell/CommunityRail.tsx',
  'src/components/shell/CommunityRail.tsx',
  'frontend/src/components/ui/OfflineBanner.tsx',
  'src/components/ui/OfflineBanner.tsx',
  'frontend/src/lib/shellMockData.ts',
  'src/lib/shellMockData.ts',
];

const replacements = [
  { from: /NEXUS username/g, to: 'CodeQuest username' },
  { from: /NEXUS Platforms/g, to: 'CodeQuest Platforms' },
  { from: /on NEXUS/g, to: 'on CodeQuest' },
  { from: /NEXUS Arena/g, to: 'CodeQuest Arena' },
  { from: /NEXUS Official/g, to: 'CodeQuest Official' },
  { from: /NEXUS Enterprise/g, to: 'CodeQuest Enterprise' },
  { from: /NEXUS Competitor/g, to: 'CodeQuest Competitor' },
  { from: /NEXUS rating/g, to: 'CodeQuest rating' },
  { from: /NEXUS arena/g, to: 'CodeQuest arena' },
  { from: /NEXUS Sentinel/g, to: 'CodeQuest Sentinel' },
  { from: /NEXUS Global Arena/g, to: 'CodeQuest Global Arena' },
  { from: /NEXUS realtime server/g, to: 'CodeQuest realtime server' },
  { from: /NEXUS Persistent Shell/g, to: 'CodeQuest Persistent Shell' },
  { from: /NEXUS API/g, to: 'CodeQuest API' },
  { from: /NEXUS VERIFIED RESUME CARD/g, to: 'CODEQUEST VERIFIED RESUME CARD' },
  { from: /"NEXUS"/g, to: '"CodeQuest"' },
  { from: /'NEXUS'/g, to: "'CodeQuest'" },
  { from: />NEXUS</g, to: '>CodeQuest<' },
  { from: /NEXUS/g, to: 'CodeQuest' },
];

let totalChanges = 0;

for (const relPath of filesToUpdate) {
  const fullPath = path.resolve(__dirname, '..', relPath);
  if (!fs.existsSync(fullPath)) continue;

  let content = fs.readFileSync(fullPath, 'utf8');
  let original = content;

  for (const r of replacements) {
    content = content.replace(r.from, r.to);
  }

  if (content !== original) {
    fs.writeFileSync(fullPath, content, 'utf8');
    totalChanges++;
    console.log(`Updated ${relPath}`);
  }
}

console.log(`Done. Updated ${totalChanges} files.`);
