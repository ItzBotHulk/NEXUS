const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: { db: { url: 'file:D:/NEXUS/NEXUS/backend/prisma/dev.db' } }
});

async function main() {
  console.log('=== STEP 1.4 & 1.5 & 1.6: ROUTES, DATABASE & MOCKS AUDIT ===\n');

  // 1. Database table counts
  const counts = {
    User: await prisma.user.count(),
    Account: await prisma.account.count(),
    Session: await prisma.session.count(),
    Profile: await prisma.profile.count(),
    Problem: await prisma.problem.count(),
    ProblemTestCase: await prisma.problemTestCase.count(),
    Submission: await prisma.submission.count(),
    Execution: await prisma.execution.count(),
    Battle: await prisma.battle.count(),
    BattleParticipant: await prisma.battleParticipant.count(),
    Community: await prisma.community.count(),
    CommunityMember: await prisma.communityMember.count(),
    Channel: await prisma.channel.count(),
    Message: await prisma.message.count(),
    VoiceRoom: await prisma.voiceRoom.count(),
    Friendship: await prisma.friendship.count(),
    Notification: await prisma.notification.count(),
    Achievement: await prisma.achievement.count(),
    UserAchievement: await prisma.userAchievement.count(),
    RatingHistory: await prisma.ratingHistory.count(),
    Company: await prisma.company.count(),
    CompanyChallenge: await prisma.companyChallenge.count(),
    ChallengeParticipant: await prisma.challengeParticipant.count(),
    ProcessedWebhook: await prisma.processedWebhook.count(),
    StudyPlan: await prisma.studyPlan.count(),
    PlanTag: await prisma.planTag.count(),
    StudyPlanTag: await prisma.studyPlanTag.count(),
    PlanStage: await prisma.planStage.count(),
    PlanItem: await prisma.planItem.count(),
    StudyPlanEnrollment: await prisma.studyPlanEnrollment.count(),
    ItemProgress: await prisma.itemProgress.count(),
    PlanCommunityLink: await prisma.planCommunityLink.count(),
    PlanBadge: await prisma.planBadge.count(),
  };

  console.log('Database Row Counts by Model:');
  console.table(counts);

  // 2. Identify unused / empty models
  const emptyModels = Object.entries(counts).filter(([_, count]) => count === 0).map(([m]) => m);
  const populatedModels = Object.entries(counts).filter(([_, count]) => count > 0).map(([m]) => m);
  console.log(`\nPopulated Models (${populatedModels.length}):`, populatedModels.join(', '));
  console.log(`Unpopulated / Unused Models (${emptyModels.length}):`, emptyModels.join(', '));

  // 3. Frontend routes enumeration
  function findAppRoutes(dir, base = '') {
    let routes = [];
    if (!fs.existsSync(dir)) return routes;
    for (const item of fs.readdirSync(dir)) {
      const full = path.join(dir, item);
      if (fs.statSync(full).isDirectory()) {
        routes = routes.concat(findAppRoutes(full, `${base}/${item}`));
      } else if (item === 'page.tsx' || item === 'route.ts') {
        let routePath = base || '/';
        // Remove route groups like (app), (auth)
        routePath = routePath.replace(/\/\([^)]+\)/g, '');
        if (routePath === '') routePath = '/';
        routes.push({
          file: path.relative('frontend/src', full).replace(/\\/g, '/'),
          type: item === 'page.tsx' ? 'PAGE' : 'API',
          route: routePath,
        });
      }
    }
    return routes;
  }

  const feRoutes = findAppRoutes('frontend/src/app');
  console.log(`\nFrontend Routes Found: ${feRoutes.length}`);

  // 4. Backend REST routes enumeration
  const backendRoutesDir = 'backend/src/routes';
  const beRouteFiles = fs.readdirSync(backendRoutesDir).filter(f => f.endsWith('.ts'));
  const beRoutes = [];

  for (const f of beRouteFiles) {
    const content = fs.readFileSync(path.join(backendRoutesDir, f), 'utf8');
    const regex = /router\.(get|post|put|delete|patch)\(\s*["']([^"']+)["']/g;
    let m;
    while ((m = regex.exec(content)) !== null) {
      beRoutes.push({
        file: `backend/src/routes/${f}`,
        method: m[1].toUpperCase(),
        path: m[2],
      });
    }
  }
  console.log(`Backend REST Endpoints Found: ${beRoutes.length}`);

  // 5. Mock Detection Scan
  console.log('\nScanning for Mock / Fake Data Artifacts...');
  const mockScanResults = [];

  function scanDirForMocks(dir) {
    if (!fs.existsSync(dir)) return;
    for (const item of fs.readdirSync(dir)) {
      if (['node_modules', '.next', 'dist', '.git', 'docs'].includes(item)) continue;
      const full = path.join(dir, item);
      if (fs.statSync(full).isDirectory()) {
        scanDirForMocks(full);
      } else if (['.ts', '.tsx', '.js'].includes(path.extname(full))) {
        const text = fs.readFileSync(full, 'utf8');
        const fileRel = path.relative('.', full).replace(/\\/g, '/');

        // Check for shellMockData import
        if (text.includes('shellMockData')) {
          mockScanResults.push({ file: fileRel, issue: 'Imports shellMockData (mock channels/members)' });
        }
        // Check for Math.random() in UI rendering
        if (fileRel.startsWith('frontend/src/app') && text.includes('Math.random()')) {
          mockScanResults.push({ file: fileRel, issue: 'Uses Math.random() in frontend route' });
        }
        // Check for "Coming soon" or placeholder strings
        if (text.includes('Coming soon') || text.includes('coming soon')) {
          mockScanResults.push({ file: fileRel, issue: 'Contains "Coming soon" placeholder text' });
        }
        // Check for fake hardcoded latency or duels
        if (text.includes('42 LIVE DUELS') || text.includes('18ms CRDT')) {
          mockScanResults.push({ file: fileRel, issue: 'Legacy fake duel/telemetry counter found' });
        }
      }
    }
  }

  scanDirForMocks('frontend/src');
  scanDirForMocks('backend/src');

  console.log(`Mock Scan Findings (${mockScanResults.length}):`);
  console.table(mockScanResults.slice(0, 25));

  fs.writeFileSync('docs/progress/step1-routes-mocks.json', JSON.stringify({
    counts,
    emptyModels,
    populatedModels,
    frontendRoutesCount: feRoutes.length,
    frontendRoutes: feRoutes,
    backendRoutesCount: beRoutes.length,
    backendRoutes: beRoutes,
    mockScanResults,
  }, null, 2));

  console.log('Saved docs/progress/step1-routes-mocks.json');
}

main().catch(console.error);
