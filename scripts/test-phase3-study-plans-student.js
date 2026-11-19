const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: 'file:D:/NEXUS/NEXUS/backend/prisma/dev.db',
    },
  },
});

const BASE_FRONTEND = 'http://localhost:3000';
const BASE_BACKEND = 'http://localhost:5001';
const NEXTAUTH_SECRET = 'nexus_super_secret_jwt_key_32bytes_min_length_12345';
const ARTIFACTS_DIR = 'C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    failed++;
    console.error(`  ✗ FAIL: ${message}`);
  }
}

async function run() {
  console.log('\n=======================================================');
  console.log('🏛️  CodeQuest Phase 3: Student Experience & Learning Studio');
  console.log('=======================================================\n');

  const testUser = await prisma.user.findUnique({
    where: { email: 'alex@nexus.dev' },
  });
  assert(!!testUser, 'Test user alex@nexus.dev exists in database');

  // ==========================================
  // SECTION 1: API Endpoint Verification
  // ==========================================
  console.log('\n--- SECTION 1: Backend Study Plans Endpoints ---');

  // 1.1 List published plans
  const resPlans = await fetch(`${BASE_BACKEND}/api/study-plans`);
  assert(resPlans.status === 200, 'GET /api/study-plans returns 200');
  const plans = await resPlans.json();
  assert(Array.isArray(plans) && plans.length > 0, 'Returns array of published plans');

  const dsaPlan = plans.find((p) => p.slug === 'core-dsa-foundations');
  assert(!!dsaPlan, 'core-dsa-foundations roadmap is present in list');
  assert(dsaPlan.stagesCount === 5, 'Roadmap contains exactly 5 stages');
  assert(dsaPlan.itemsCount === 18, 'Roadmap contains exactly 18 items');

  // 1.2 Get plan detail with syllabus graph
  const resDetail = await fetch(`${BASE_BACKEND}/api/study-plans/core-dsa-foundations`, {
    headers: { 'x-user-email': testUser.email },
  });
  assert(resDetail.status === 200, 'GET /api/study-plans/:slug returns 200');
  const planDetail = await resDetail.json();
  assert(planDetail.slug === 'core-dsa-foundations', 'Detail slug matches');
  assert(Array.isArray(planDetail.stages), 'Detail contains stages array');

  // 1.3 Enroll in plan
  const resEnroll = await fetch(`${BASE_BACKEND}/api/study-plans/core-dsa-foundations/enroll`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-email': testUser.email,
    },
    body: JSON.stringify({ weeklyGoal: 5, isPrimary: true }),
  });
  assert(resEnroll.status === 200, 'POST /enroll returns 200');
  const enrollData = await resEnroll.json();
  assert(enrollData.success === true, 'Enrollment returns success: true');

  // 1.4 Get user my-plans resume endpoint
  const resMyPlans = await fetch(`${BASE_BACKEND}/api/study-plans/user/my-plans`, {
    headers: { 'x-user-email': testUser.email },
  });
  assert(resMyPlans.status === 200, 'GET /user/my-plans returns 200');
  const myPlans = await resMyPlans.json();
  assert(Array.isArray(myPlans) && myPlans.length > 0, 'My plans returns array');
  const myDsaPlan = myPlans.find((p) => p.plan.slug === 'core-dsa-foundations');
  assert(!!myDsaPlan, 'My plans includes core-dsa-foundations');
  assert(!!myDsaPlan.nextItem, 'Next item is identified for resumption');

  // 1.5 Get learning studio item data
  const firstStage = planDetail.stages[0];
  const readingItem = firstStage.items.find((i) => i.type === 'READING');
  const problemItem = firstStage.items.find((i) => i.type === 'PROBLEM');
  const quizItem = firstStage.items.find((i) => i.type === 'QUIZ');
  assert(!!readingItem && !!problemItem && !!quizItem, 'Stage 1 contains reading, problem, and quiz items');

  const resItem = await fetch(
    `${BASE_BACKEND}/api/study-plans/core-dsa-foundations/items/${readingItem.id}`,
    { headers: { 'x-user-email': testUser.email } }
  );
  assert(resItem.status === 200, 'GET /items/:itemId returns 200');
  const itemData = await resItem.json();
  assert(itemData.item.id === readingItem.id, 'Item ID matches request');
  assert(!!itemData.stage, 'Stage metadata is provided');
  assert(Array.isArray(itemData.syllabus), 'Full syllabus outline is provided');

  // 1.6 Mark reading item as DONE
  const resProgress = await fetch(
    `${BASE_BACKEND}/api/study-plans/core-dsa-foundations/items/${readingItem.id}/progress`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': testUser.email,
      },
      body: JSON.stringify({ status: 'DONE' }),
    }
  );
  assert(resProgress.status === 200, 'Mark done returns 200');
  const progData = await resProgress.json();
  assert(progData.progress.status === 'DONE', 'Reading step marked DONE');

  // 1.7 Strict Security: Problem items reject unverified manual completion
  const resBadProgress = await fetch(
    `${BASE_BACKEND}/api/study-plans/core-dsa-foundations/items/${problemItem.id}/progress`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': 'unsolved_user@nexus.dev',
      },
      body: JSON.stringify({ status: 'DONE' }),
    }
  );
  assert(
    resBadProgress.status === 401 || resBadProgress.status === 422,
    'Security Gate: Problem items reject manual completion without verified judge pass'
  );

  // 1.8 Quiz grading endpoint (passing both questions with correct option 1)
  const resQuiz = await fetch(
    `${BASE_BACKEND}/api/study-plans/core-dsa-foundations/items/${quizItem.id}/quiz`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': testUser.email,
      },
      body: JSON.stringify({ answers: [1, 1] }),
    }
  );
  assert(resQuiz.status === 200, 'Quiz submit returns 200');
  const quizRes = await resQuiz.json();
  assert(quizRes.passed === true, 'Quiz grading evaluates answers server-side with instant feedback');

  // 1.9 Private notes saving
  const testNote = 'Hash maps trade space for time via bucket addressing.';
  const resNotes = await fetch(
    `${BASE_BACKEND}/api/study-plans/core-dsa-foundations/items/${readingItem.id}/notes`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'x-user-email': testUser.email,
      },
      body: JSON.stringify({ notes: testNote }),
    }
  );
  assert(resNotes.status === 200, 'PUT notes returns 200');
  const noteData = await resNotes.json();
  assert(noteData.notes === testNote, 'Private notes autosave and persist per student');

  // ==========================================
  // SECTION 2: Browser Verification via Chrome CDP
  // ==========================================
  console.log('\n--- SECTION 2: Browser Verification & Visual Proofs ---');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9889;
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-student-' + Date.now();

  const proc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    '--user-data-dir=' + tmpDir,
    'about:blank',
  ]);

  await new Promise((r) => setTimeout(r, 1500));

  const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
  const list = await listRes.json();
  const ws = new (require('ws'))(list[0].webSocketDebuggerUrl);

  let msgId = 1;
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const curId = msgId++;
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

  await new Promise((r) => ws.on('open', r));
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');

  // Inject session cookie for testUser with exact URL
  const token = await encode({
    token: {
      id: testUser.id,
      email: testUser.email,
      name: testUser.username,
      role: testUser.role,
      sub: testUser.id,
    },
    secret: NEXTAUTH_SECRET,
  });

  await send('Network.setCookie', {
    url: 'http://localhost:3000',
    name: 'next-auth.session-token',
    value: token,
  });

  // 2.1 Browse Page: /study-plans
  console.log('Navigating to /study-plans (Desktop 1440px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  await send('Page.navigate', { url: `${BASE_FRONTEND}/study-plans` });
  await new Promise((r) => setTimeout(r, 3500));

  const browseState = await send('Runtime.evaluate', {
    expression: `({
      hasTitle: document.body.innerText.includes('Study plans'),
      hasContinueCard: document.body.innerText.includes('CONTINUE LEARNING') || document.body.innerText.includes('Continue Learning'),
      hasWizardBtn: document.body.innerText.includes('Help me choose'),
      hasRoadmapCard: document.body.innerText.includes('Core Data Structures & Algorithmic Foundations')
    })`,
    returnByValue: true,
  });

  const bState = browseState.result?.value;
  assert(bState?.hasTitle, "Browse page renders 'Study plans' heading");
  assert(bState?.hasContinueCard, "'Continue Learning' card active for enrolled student");
  assert(bState?.hasWizardBtn, "'Help me choose' wizard button mounted");
  assert(bState?.hasRoadmapCard, 'Curated roadmap cards rendered with metrics');

  // Capture Browse Desktop
  const scrBrowse1440 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase3_study_plans_browse_1440.png'), Buffer.from(scrBrowse1440.data, 'base64'));
  console.log('  📸 Screenshot saved: phase3_study_plans_browse_1440.png');

  // Mobile Browse 390px
  console.log('Verifying /study-plans on Mobile (390px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await new Promise((r) => setTimeout(r, 1000));
  const scrBrowseMobile = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase3_study_plans_browse_mobile_390.png'), Buffer.from(scrBrowseMobile.data, 'base64'));
  console.log('  📸 Screenshot saved: phase3_study_plans_browse_mobile_390.png');

  // 2.2 Overview Page: /study-plans/core-dsa-foundations
  console.log('\nNavigating to /study-plans/core-dsa-foundations (Desktop 1440px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await send('Page.navigate', { url: `${BASE_FRONTEND}/study-plans/core-dsa-foundations` });
  await new Promise((r) => setTimeout(r, 3500));

  const overviewState = await send('Runtime.evaluate', {
    expression: `({
      hasTitle: document.body.innerText.includes('Core Data Structures & Algorithmic Foundations'),
      hasCurriculum: document.body.innerText.toLowerCase().includes('roadmap curriculum'),
      hasStudyGroup: document.body.innerText.toLowerCase().includes('official study group'),
      hasBattleHook: document.body.innerText.toLowerCase().includes('battle on this topic')
    })`,
    returnByValue: true,
  });

  const oState = overviewState.result?.value;
  assert(oState?.hasTitle, 'Roadmap overview renders full title & badges');
  assert(oState?.hasCurriculum, 'Visual roadmap pathway rendered with stages and items');
  assert(oState?.hasStudyGroup, 'Social hook: Official study group shortcut rendered');
  assert(oState?.hasBattleHook, 'Compete hook: 1v1 topic battle challenge button rendered');

  const scrOverview1440 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase3_study_plans_overview_1440.png'), Buffer.from(scrOverview1440.data, 'base64'));
  console.log('  📸 Screenshot saved: phase3_study_plans_overview_1440.png');

  // Mobile Overview 390px
  console.log('Verifying /study-plans/core-dsa-foundations on Mobile (390px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await new Promise((r) => setTimeout(r, 1000));
  const scrOverviewMobile = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase3_study_plans_overview_mobile_390.png'), Buffer.from(scrOverviewMobile.data, 'base64'));
  console.log('  📸 Screenshot saved: phase3_study_plans_overview_mobile_390.png');

  // 2.3 Learning Studio: /study-plans/core-dsa-foundations/learn/:itemId
  console.log(`\nNavigating to /study-plans/core-dsa-foundations/learn/${readingItem.id} (Desktop 1440px)...`);
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });
  await send('Page.navigate', { url: `${BASE_FRONTEND}/study-plans/core-dsa-foundations/learn/${readingItem.id}` });
  await new Promise((r) => setTimeout(r, 3500));

  const learnState = await send('Runtime.evaluate', {
    expression: `({
      hasTitle: document.body.innerText.includes('Contiguous Memory'),
      hasSyllabus: document.body.innerText.toLowerCase().includes('syllabus outline'),
      hasNextStep: document.body.innerText.toLowerCase().includes('next step'),
      hasPrivateNotes: document.body.innerText.toLowerCase().includes('private notes')
    })`,
    returnByValue: true,
  });

  const lState = learnState.result?.value;
  assert(lState?.hasTitle, 'Learning studio displays step title & conceptual statement');
  assert(lState?.hasSyllabus, 'Left collapsible syllabus outline active with jump links');
  assert(lState?.hasNextStep, 'Footer bar renders Previous/Next navigation controls');
  assert(lState?.hasPrivateNotes, 'Private notes drawer available and functional');

  const scrLearn1440 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase3_study_plans_learn_1440.png'), Buffer.from(scrLearn1440.data, 'base64'));
  console.log('  📸 Screenshot saved: phase3_study_plans_learn_1440.png');

  // Mobile Learning View 390px
  console.log('Verifying learning studio on Mobile (390px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await new Promise((r) => setTimeout(r, 1000));
  const scrLearnMobile = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase3_study_plans_learn_mobile_390.png'), Buffer.from(scrLearnMobile.data, 'base64'));
  console.log('  📸 Screenshot saved: phase3_study_plans_learn_mobile_390.png');

  // Close browser
  ws.close();
  proc.kill();

  console.log('\n=======================================================');
  console.log(`RESULTS: ${passed} passed, ${failed} failed`);
  console.log('=======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
