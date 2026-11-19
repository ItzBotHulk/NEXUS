const { spawn } = require('child_process');
const fs = require('fs');
const { encode } = require('next-auth/jwt');

const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || 'nexus_super_secret_jwt_key_32bytes_min_length_12345';

async function runTests() {
  console.log('=======================================================');
  console.log('🏛️  CodeQuest Phase 2: Study Plans Data Model & Admin Engine');
  console.log('=======================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  // --- SECTION 1: Prisma Schema & Models ---
  console.log('--- SECTION 1: Prisma Schema & Model Registration ---');
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();

  try {
    const planCount = await prisma.studyPlan.count();
    assert(typeof planCount === 'number', 'StudyPlan model registered and queryable');
    const stageCount = await prisma.planStage.count();
    assert(typeof stageCount === 'number', 'PlanStage model registered and queryable');
    const itemCount = await prisma.planItem.count();
    assert(typeof itemCount === 'number', 'PlanItem model registered and queryable');
    const tagCount = await prisma.planTag.count();
    assert(typeof tagCount === 'number', 'PlanTag model registered and queryable');
    const enrollmentCount = await prisma.studyPlanEnrollment.count();
    assert(typeof enrollmentCount === 'number', 'StudyPlanEnrollment model registered and queryable');
    const progressCount = await prisma.itemProgress.count();
    assert(typeof progressCount === 'number', 'ItemProgress model registered and queryable');
    const badgeCount = await prisma.planBadge.count();
    assert(typeof badgeCount === 'number', 'PlanBadge model registered and queryable');
  } catch (err) {
    assert(false, `Prisma model query failed: ${err.message}`);
  }

  // --- SECTION 2: Role Authorization Gates ---
  console.log('\n--- SECTION 2: Role Authorization & Security Gates ---');
  try {
    const unauth = await fetch('http://localhost:5001/api/admin/study-plans');
    assert(unauth.status === 401, 'Unauthenticated access to admin routes is blocked (401)');

    const nonAdmin = await fetch('http://localhost:5001/api/admin/study-plans', {
      headers: { 'x-user-email': 'test@gmail.com' }
    });
    assert(nonAdmin.status === 403, 'Non-admin users are strictly blocked from admin routes (403)');

    const admin = await fetch('http://localhost:5001/api/admin/study-plans', {
      headers: { 'x-user-email': 'alex@nexus.dev' }
    });
    assert(admin.status === 200, 'ADMIN role is successfully authorized (200)');
  } catch (err) {
    assert(false, `Authorization tests failed: ${err.message}`);
  }

  // --- SECTION 3: Dry-Run Import Validation ---
  console.log('\n--- SECTION 3: Schema Validation & Dry-Run Inspector ---');
  try {
    // 1. Missing problem slug check
    const badProblem = await fetch('http://localhost:5001/api/admin/study-plans/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-email': 'alex@nexus.dev' },
      body: JSON.stringify({
        dryRun: true,
        planData: {
          title: 'Invalid Problem Plan',
          slug: 'invalid-problem-plan',
          shortDesc: 'Testing missing problem slug verification.',
          goal: 'DSA_CORE',
          level: 'BEGINNER',
          estimatedHours: 5,
          tags: ['Arrays'],
          stages: [{
            title: 'Stage 1',
            items: [{
              type: 'PROBLEM',
              title: 'Fake Problem',
              estimatedMins: 15,
              problemSlug: 'non-existent-problem-slug-999'
            }]
          }]
        }
      })
    });
    const badProblemRes = await badProblem.json();
    assert(badProblem.status === 422, 'Dry-run rejects unverified problem slugs (422)');
    assert(badProblemRes.errors && badProblemRes.errors.length > 0, 'Dry-run returns exact semantic error breakdown');

    // 2. Valid dry-run check
    const validDryRun = await fetch('http://localhost:5001/api/admin/study-plans/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-email': 'alex@nexus.dev' },
      body: JSON.stringify({
        dryRun: true,
        planData: {
          title: 'Binary Search Essentials',
          slug: 'binary-search-essentials',
          shortDesc: 'Master monotonic intervals and binary search boundaries.',
          goal: 'DSA_CORE',
          level: 'BEGINNER',
          estimatedHours: 6,
          coverIcon: 'Layers',
          tags: ['Binary Search'],
          stages: [{
            title: 'Stage 1: Core Logarithmic Search',
            items: [{
              type: 'PROBLEM',
              title: 'Binary Search Target Index',
              estimatedMins: 20,
              problemSlug: 'binary-search'
            }]
          }]
        }
      })
    });
    const validDryRunRes = await validDryRun.json();
    assert(validDryRun.status === 200 && validDryRunRes.valid === true, 'Valid dry-run passes all schema and problem checks');
    assert(validDryRunRes.summary && validDryRunRes.summary.problemsCount === 1, 'Dry-run generates accurate summary metadata');
  } catch (err) {
    assert(false, `Dry-run import tests failed: ${err.message}`);
  }

  // --- SECTION 4: Seeded Roadmap & Public API ---
  console.log('\n--- SECTION 4: Public Study Plans API & Seeding ---');
  try {
    const publicList = await fetch('http://localhost:5001/api/study-plans');
    const publicData = await publicList.json();
    assert(publicList.status === 200, 'Public study plans endpoint is accessible without credentials (200)');
    assert(Array.isArray(publicData) && publicData.length > 0, 'Public endpoint returns seeded published roadmaps');
    
    const corePlan = publicData.find(p => p.slug === 'core-dsa-foundations');
    assert(!!corePlan, 'Core DSA Foundations roadmap is published and listed');
    assert(corePlan.stagesCount === 5, 'Core DSA Foundations has exactly 5 stages');
    assert(corePlan.itemsCount === 18, 'Core DSA Foundations has exactly 18 items');

    const detailRes = await fetch('http://localhost:5001/api/study-plans/core-dsa-foundations');
    const detailData = await detailRes.json();
    assert(detailRes.status === 200, 'Roadmap detail by slug endpoint returns 200');
    assert(detailData.stages && detailData.stages.length === 5, 'Full stage hierarchy rendered in detail response');
    assert(detailData.badges && detailData.badges.length > 0, 'Completion badge defined for the roadmap');
  } catch (err) {
    assert(false, `Public API tests failed: ${err.message}`);
  }

  // --- SECTION 5: Browser Verification on /admin/study-plans ---
  console.log('\n--- SECTION 5: Admin UI Browser Verification (1440px) ---');
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9885;
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-admin-' + Date.now();

  const proc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    '--user-data-dir=' + tmpDir,
    'about:blank',
  ]);

  await new Promise(r => setTimeout(r, 1500));

  const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
  const list = await listRes.json();
  const ws = new (require('ws'))(list[0].webSocketDebuggerUrl);

  let id = 1;
  const send = (method, params = {}) => new Promise((resolve) => {
    const curId = id++;
    const listener = (msg) => {
      const data = JSON.parse(msg);
      if (data.id === curId) {
        ws.removeListener('message', listener);
        resolve(data.result);
      }
    };
    ws.on('message', listener);
    ws.send(JSON.stringify({ id: curId, method, params }));
  });

  await new Promise(r => ws.on('open', r));
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  // Inject session cookie for alex@nexus.dev (ADMIN)
  console.log('  Injecting authenticated ADMIN session...');
  const token = await encode({
    token: {
      id: 'cmsjb01y90005s07svg2uw25a',
      email: 'alex@nexus.dev',
      name: 'alex_coder',
      role: 'ADMIN',
      sub: 'cmsjb01y90005s07svg2uw25a',
    },
    secret: NEXTAUTH_SECRET,
  });

  await send('Network.enable');
  await send('Network.setCookie', {
    name: 'next-auth.session-token',
    value: token,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    secure: false,
  });

  await send('Page.navigate', { url: 'http://localhost:3000/admin/study-plans' });
  await new Promise(r => setTimeout(r, 3500));

  const pageState = await send('Runtime.evaluate', {
    expression: `({
      title: document.title,
      bodyText: document.body.innerText.substring(0, 400),
      hasAdminBadge: document.body.innerText.includes('ADMIN'),
      hasRoadmapCard: document.body.innerText.includes('Core Data Structures & Algorithmic Foundations'),
      hasImportTab: document.body.innerText.includes('JSON Import & Dry-Run Inspector')
    })`,
    returnByValue: true
  });

  const state = pageState.result?.value;
  assert(state?.hasAdminBadge, 'Admin UI displays prominent ADMIN role tag');
  assert(state?.hasRoadmapCard, 'Admin UI renders published Core DSA Foundations roadmap card');
  assert(state?.hasImportTab, 'Admin UI provides JSON Import & Dry-Run Inspector tab');

  // Capture screenshot of Admin UI
  const scr = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\phase2_admin_study_plans_1440.png', Buffer.from(scr.data, 'base64'));
  console.log('  📸 Screenshot saved: phase2_admin_study_plans_1440.png');

  // Mobile Viewport at 390px
  console.log('  Verifying mobile layout at 390px...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await new Promise(r => setTimeout(r, 1000));

  const mobileState = await send('Runtime.evaluate', {
    expression: `({
      scrollW: document.documentElement.scrollWidth,
      winW: window.innerWidth,
      hasNoOverflow: document.documentElement.scrollWidth <= window.innerWidth
    })`,
    returnByValue: true
  });
  assert(mobileState.result?.value?.hasNoOverflow, 'Admin UI has zero horizontal overflow at 390px');

  const scrMob = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\phase2_admin_study_plans_mobile_390.png', Buffer.from(scrMob.data, 'base64'));
  console.log('  📸 Screenshot saved: phase2_admin_study_plans_mobile_390.png');

  proc.kill();
  ws.close();
  await prisma.$disconnect();

  console.log('\n=======================================================');
  console.log(`RESULTS: ${passed} passed, ${failed} failed`);
  console.log('=======================================================');

  if (failed > 0) process.exit(1);
}

runTests().catch(console.error);
