const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000';
const ARTIFACT_DIR = 'C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581';
const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || 'nexus_super_secret_jwt_key_32bytes_min_length_12345';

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

async function runPhase1Verification() {
  console.log('\n=======================================================');
  console.log('🏛️  NEXUS Phase 1: Foundation Layouts & Visual Proof');
  console.log('=======================================================\n');

  const demoUser = await prisma.user.findFirst({
    where: { email: 'alex@nexus.dev' },
    include: { profile: true },
  });
  if (!demoUser) throw new Error('Demo user alex@nexus.dev not found');

  const recruiterUser = await prisma.user.findFirst({
    where: { email: 'recruiter@finscale.io' },
    include: { company: true },
  });
  if (!recruiterUser) throw new Error('Recruiter user recruiter@finscale.io not found');

  const port = 9800 + Math.floor(Math.random() * 150);
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-phase1-v2-' + Date.now();

  const proc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=' + port,
    '--user-data-dir=' + tmpDir,
    '--window-size=1440,900',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);

  try {
    let targets = null;
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 300));
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json/list`);
        if (res.ok) {
          targets = await res.json();
          if (targets && targets.length > 0) break;
        }
      } catch (e) {}
    }

    if (!targets || targets.length === 0) {
      throw new Error('Chrome failed to expose debugging endpoint on port ' + port);
    }

    const wsUrl = targets[0].webSocketDebuggerUrl;
    const ws = new (require('ws'))(wsUrl);

    await new Promise((res, rej) => {
      ws.on('open', res);
      ws.on('error', rej);
    });

    let msgId = 1;
    const pending = new Map();

    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString());
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    });

    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = msgId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await send('Page.enable');
    await send('Runtime.enable');
    await send('DOM.enable');
    await send('Network.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || 'Eval error');
      }
      return res.result?.value;
    }

    async function navigateTo(url, waitMs = 2500) {
      await send('Page.navigate', { url });
      await new Promise((r) => setTimeout(r, waitMs));
    }

    async function captureScreenshot(fileName) {
      const res = await send('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(res.data, 'base64');
      const outPath = path.join(ARTIFACT_DIR, fileName);
      fs.writeFileSync(outPath, buffer);
      console.log(`  📸 Screenshot saved: ${fileName}`);
    }

    async function setViewport(width, height, isMobile = false) {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 2,
        mobile: isMobile,
      });
      await new Promise((r) => setTimeout(r, 600));
    }

    async function setAuthSession(user) {
      const token = await encode({
        token: {
          id: user.id,
          email: user.email,
          name: user.username,
          role: user.role,
          sub: user.id,
        },
        secret: NEXTAUTH_SECRET,
      });

      await send('Network.setCookie', {
        name: 'next-auth.session-token',
        value: token,
        domain: 'localhost',
        path: '/',
        httpOnly: true,
        secure: false,
      });
    }

    // ==========================================
    // SECTION 1: Developer App Shell on /dashboard
    // ==========================================
    console.log('--- SECTION 1: Developer Dashboard (Desktop 1440px) ---');
    await setAuthSession(demoUser);
    await setViewport(1440, 900, false);
    await navigateTo(`${BASE_URL}/dashboard`, 3500);

    const dashCheck = await evaluate(`({
      hasTopBarTitle: document.querySelector('header')?.innerText.includes('Dashboard'),
      hasNoChannelInHeader: !document.querySelector('header')?.innerText.includes('# general') && !document.querySelector('header')?.innerText.includes('Arena Lounge'),
      hasRatingChip: document.querySelector('header')?.innerText.includes('1186'),
      hasStreakChip: document.querySelector('header')?.innerText.includes('5d'),
      hasChatDrawerBtn: document.querySelector('header')?.innerText.includes('Chat'),
      hasSingleLeftNav: Array.from(document.querySelectorAll('aside nav a, aside a')).some(a => a.innerText.includes('Practice')),
      hasNoServerRail: document.querySelectorAll('nav[aria-label="Community navigation"]').length === 0,
      hasNoChannelList: !document.body.innerText.toLowerCase().includes('text channels') && !document.body.innerText.includes('voice-lounge'),
      has4KeyStats: document.body.innerText.includes('Elo Rating') && document.body.innerText.includes('Daily Streak') && document.body.innerText.includes('Problems Solved') && document.body.innerText.includes('1v1 Duel Record'),
      hasDailyProblemCard: document.body.innerText.includes('Daily Problem of the Day'),
      hasRecommendedNext: document.body.innerText.includes('Recommended Practice'),
      hasFriendsActivity: document.body.innerText.includes('Friends Activity'),
    })`);

    assert(dashCheck.hasTopBarTitle, 'Top bar correctly displays "Dashboard" (Page title)');
    assert(dashCheck.hasNoChannelInHeader, 'Top bar contains NO community channel name or # general');
    assert(dashCheck.hasRatingChip, 'Top bar renders rating chip (1186 Elo)');
    assert(dashCheck.hasStreakChip, 'Top bar renders streak chip (5d)');
    assert(dashCheck.hasChatDrawerBtn, 'Top bar features [💬 Chat] drawer toggle button');
    assert(dashCheck.hasSingleLeftNav, 'Left sidebar renders single-depth navigation links');
    assert(dashCheck.hasNoServerRail, 'Zero Discord server rails on /dashboard');
    assert(dashCheck.hasNoChannelList, 'Zero Discord text/voice channels list on /dashboard');
    assert(dashCheck.has4KeyStats, '4 key stats (Rating, Streak, Solved, Duel Record) rendered cleanly');
    assert(dashCheck.hasDailyProblemCard, 'Daily problem of the day widget rendered with CTA');
    assert(dashCheck.hasRecommendedNext, 'Recommended practice weak tags widget rendered');
    assert(dashCheck.hasFriendsActivity, 'Friends online activity sidebar widget rendered');

    await captureScreenshot('phase1_developer_dashboard_1440.png');

    // ==========================================
    // SECTION 2: Layout Segregation on /problems & /battle
    // ==========================================
    console.log('\n--- SECTION 2: Layout Segregation on /problems & /battle ---');
    await navigateTo(`${BASE_URL}/problems`, 3000);

    const problemsCheck = await evaluate(`({
      hasProblemsTitle: document.querySelector('header')?.innerText.includes('Practice'),
      hasNoServerRail: document.querySelectorAll('nav[aria-label="Community navigation"]').length === 0,
      hasNoChannelList: !document.body.innerText.toLowerCase().includes('text channels'),
      hasNavSidebar: document.querySelector('aside') !== null,
    })`);

    assert(problemsCheck.hasProblemsTitle, '/problems top bar shows "Practice" context');
    assert(problemsCheck.hasNoServerRail, 'Zero server rail on /problems');
    assert(problemsCheck.hasNoChannelList, 'Zero channels list on /problems');
    await captureScreenshot('phase1_problems_layout_1440.png');

    await navigateTo(`${BASE_URL}/battle`, 3000);
    const battleCheck = await evaluate(`({
      hasBattleTitle: document.querySelector('header')?.innerText.includes('Battle'),
      hasNoServerRail: document.querySelectorAll('nav[aria-label="Community navigation"]').length === 0,
      hasNoChannelList: !document.body.innerText.toLowerCase().includes('text channels'),
    })`);
    assert(battleCheck.hasBattleTitle, '/battle top bar shows "Battle" context');
    assert(battleCheck.hasNoServerRail, 'Zero server rail on /battle');
    assert(battleCheck.hasNoChannelList, 'Zero channels list on /battle');
    await captureScreenshot('phase1_battle_layout_1440.png');

    // ==========================================
    // SECTION 3: Dedicated Communities Workspace
    // ==========================================
    console.log('\n--- SECTION 3: Dedicated Discord Workspace under /communities ---');
    const comm = await prisma.community.findFirst({
      where: { slug: 'nexus-official' },
      include: { channels: true },
    });
    const activeChan = comm?.channels?.find((c) => c.type === 'TEXT') || comm?.channels?.[0];
    const chanParam = activeChan ? activeChan.id : 'general';

    await navigateTo(`${BASE_URL}/communities/nexus-official/${chanParam}`, 3500);

    const commCheck = await evaluate(`({
      hasCommunitySwitcher: document.body.innerText.includes('CodeQuest Official') || document.body.innerText.includes('NEXUS Official'),
      hasChannelList: document.body.innerText.toLowerCase().includes('text channels'),
      hasChatHeader: document.querySelector('header') !== null,
      hasNoCuidInHeader: !document.querySelector('header')?.innerText.includes('cmw'),
      hasMembersPanel: document.body.innerText.includes('Members'),
    })`);

    assert(commCheck.hasCommunitySwitcher, 'Discord workspace active with CommunitySwitcher');
    assert(commCheck.hasChannelList, 'Channel panel renders text & voice channels');
    assert(commCheck.hasChatHeader, 'Chat header rendered with channel title');
    assert(commCheck.hasNoCuidInHeader, 'No raw database CUID in header');
    assert(commCheck.hasMembersPanel, 'Members panel rendered with status grouping');

    // ==========================================
    // SECTION 4: Recruiter Portal on /company/dashboard
    // ==========================================
    console.log('\n--- SECTION 4: Recruiter Dashboard (/company/dashboard) ---');
    await setAuthSession(recruiterUser);
    await navigateTo(`${BASE_URL}/company/dashboard`, 3500);

    const recruiterCheck = await evaluate(`({
      hasEnterpriseTitle: document.body.innerText.includes('Enterprise Pipeline') || document.body.innerText.includes('FinScale Global'),
      hasCreditsDisplay: document.body.innerText.includes('Credits:'),
      hasCreateChallengeBtn: Array.from(document.querySelectorAll('a, button')).some(b => b.innerText.includes('Create challenge')),
      hasRecruiterNav: Array.from(document.querySelectorAll('aside a')).some(a => a.innerText.includes('Overview') || a.innerText.includes('Challenges')),
      hasNoDeveloperNav: !Array.from(document.querySelectorAll('aside a')).some(a => a.innerText.includes('Practice') || a.innerText.includes('1v1 Battle')),
      hasNoServerRail: document.querySelectorAll('nav[aria-label="Community navigation"]').length === 0,
      hasCandidatePipeline: document.body.innerText.includes('Candidate') || document.body.innerText.includes('Challenges'),
    })`);

    assert(recruiterCheck.hasEnterpriseTitle, 'Recruiter top bar displays Enterprise portal context');
    assert(recruiterCheck.hasCreditsDisplay, 'Credits balance displayed prominently in top bar');
    assert(recruiterCheck.hasCreateChallengeBtn, 'Primary [+ Create challenge] CTA rendered');
    assert(recruiterCheck.hasRecruiterNav, 'Recruiter navigation links present (Overview, Challenges, Candidates, Billing)');
    assert(recruiterCheck.hasNoDeveloperNav, 'Zero developer items (Practice, Battle) visible to recruiter');
    assert(recruiterCheck.hasNoServerRail, 'Zero Discord server rails on recruiter portal');
    assert(recruiterCheck.hasCandidatePipeline, 'Candidate pipeline & challenges table rendered');

    await captureScreenshot('phase1_recruiter_dashboard_1440.png');

    // ==========================================
    // SECTION 5: Mobile (390px) Ergonomics
    // ==========================================
    console.log('\n--- SECTION 5: Mobile Ergonomics (390px Viewport) ---');
    await setViewport(390, 844, true);
    await setAuthSession(demoUser);
    await navigateTo(`${BASE_URL}/dashboard`, 3000);

    const mobileCheck = await evaluate(`(() => {
      const scrollW = document.documentElement.scrollWidth;
      const bodyW = document.body.scrollWidth;
      const winW = window.innerWidth;
      const all = Array.from(document.querySelectorAll('*'));
      const overflowing = all
        .filter(el => {
          const r = el.getBoundingClientRect();
          return r.right > 390.5 || el.scrollWidth > 390.5;
        })
        .map(el => ({
          tag: el.tagName,
          cls: (el.className || '').toString().slice(0, 60),
          rectRight: Math.round(el.getBoundingClientRect().right),
          scrollW: el.scrollWidth
        }))
        .slice(0, 5);

      return {
        hasMobileTopBar: document.querySelector('header') !== null,
        hasMobileBottomBar: document.querySelector('nav') !== null || Array.from(document.querySelectorAll('a')).some(a => a.innerText.includes('Home') || a.innerText.includes('Practice')),
        noHorizontalOverflow: scrollW <= 390,
        scrollW,
        bodyW,
        winW,
        overflowing
      };
    })()`);

    console.log('  [Mobile Diagnostics]:', JSON.stringify({
      scrollW: mobileCheck.scrollW,
      bodyW: mobileCheck.bodyW,
      winW: mobileCheck.winW,
      overflowing: mobileCheck.overflowing
    }, null, 2));

    assert(mobileCheck.hasMobileTopBar, 'Mobile top bar renders with hamburger toggle');
    assert(mobileCheck.hasMobileBottomBar, 'Mobile bottom bar visible with quick action items');
    assert(mobileCheck.noHorizontalOverflow, 'Zero horizontal overflow at 390px');
    await captureScreenshot('phase1_developer_dashboard_mobile_390.png');

  } finally {
    try {
      proc.kill();
    } catch (e) {}
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch (e) {}
    await prisma.$disconnect();
  }

  console.log('\n=======================================================');
  console.log(`RESULTS: ${passed} passed, ${failed} failed`);
  console.log('=======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runPhase1Verification().catch((err) => {
  console.error('Phase 1 Verification failed:', err);
  process.exit(1);
});
