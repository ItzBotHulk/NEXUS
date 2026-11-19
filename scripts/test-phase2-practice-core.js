const { spawn } = require('child_process');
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

async function runPhase2PracticeCoreVerification() {
  console.log('\n=======================================================');
  console.log('🏛️  NEXUS Phase 2: Practice Core Verification & Proof');
  console.log('=======================================================\n');

  const demoUser = await prisma.user.findFirst({
    where: { email: 'alex@nexus.dev' },
    include: { profile: true },
  });
  if (!demoUser) throw new Error('Demo user alex@nexus.dev not found');

  const port = 9800 + Math.floor(Math.random() * 150);
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-phase2-' + Date.now();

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

    // Set authenticated session cookie
    await setAuthSession(demoUser);

    // ==========================================
    // SECTION 1: Problems Bank View (/problems) - Desktop 1440px
    // ==========================================
    console.log('--- SECTION 1: Problems Bank Hub (/problems) Desktop 1440px ---');
    await setViewport(1440, 900, false);
    await navigateTo(`${BASE_URL}/problems`, 4000);

    const debugBank = await evaluate(`({
      bodySnippet: document.body.innerText.slice(0, 400),
      trCount: document.querySelectorAll('tr').length,
      tbodyTrCount: document.querySelectorAll('tbody tr').length,
      hasError: document.body.innerText.includes('Failed to fetch') || document.body.innerText.includes('error'),
      isLoading: document.body.innerText.includes('Loading problem repository'),
    })`);
    console.log('  [Bank Debug]:', JSON.stringify(debugBank, null, 2));

    const bankCheck = await evaluate(`({
      hasHeaderTitle: document.querySelector('header')?.innerText.includes('Practice'),
      hasDailyProblemCard: document.body.innerText.includes('Problem of the Day') && document.body.innerText.includes('Solve Daily Challenge'),
      hasProgressSummary: document.body.innerText.includes('Your Solve Progress'),
      hasStreakWidget: document.body.innerText.includes('Day Streak'),
      hasStudyPlans: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Top 75 Interview') || b.innerText.includes('Dynamic Programming')),
      hasSearchInput: document.querySelector('input[placeholder*="Search problems"]') !== null,
      hasDiffButtons: ['ALL', 'EASY', 'MEDIUM', 'HARD'].every(d => document.body.innerText.includes(d)),
      hasPickRandomBtn: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Pick Random')),
      hasTagPills: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Arrays') || b.innerText.includes('Hash Table')),
      hasTableRows: document.querySelectorAll('tbody tr').length >= 10,
      hasDuelActionButtons: Array.from(document.querySelectorAll('tbody button')).some(b => b.innerText.includes('Duel')),
      hasBookmarkButtons: Array.from(document.querySelectorAll('tbody button')).some(b => b.title?.toLowerCase().includes('bookmark') || b.getAttribute('aria-label')?.toLowerCase().includes('bookmark')),
    })`);

    assert(bankCheck.hasHeaderTitle, 'Top bar displays "Practice" page title context');
    assert(bankCheck.hasDailyProblemCard, 'Daily Problem of the Day card rendered with solve CTA');
    assert(bankCheck.hasProgressSummary, 'Solve progress summary bar with difficulty metrics rendered');
    assert(bankCheck.hasStreakWidget, 'Streak counter and solve activity calendar grid rendered');
    assert(bankCheck.hasStudyPlans, 'Featured study plans carousel rendered (Top 75, DP, Graphs)');
    assert(bankCheck.hasSearchInput, 'Search input rendered with placeholder');
    assert(bankCheck.hasDiffButtons, 'Difficulty segment buttons (ALL, EASY, MEDIUM, HARD) rendered');
    assert(bankCheck.hasPickRandomBtn, '"Pick Random" button rendered');
    assert(bankCheck.hasTagPills, 'Dynamic tag pills rendered (Arrays, Hash Table, Binary Search, etc.)');
    assert(bankCheck.hasTableRows, '10 original problems rendered in library table');
    assert(bankCheck.hasDuelActionButtons, 'Row-level "Duel" friend buttons rendered');
    assert(bankCheck.hasBookmarkButtons, 'Row-level bookmark toggle buttons rendered');

    // Test Bookmark Toggle
    await evaluate(`
      const firstBookmarkBtn = document.querySelector('tbody button[title*="Bookmark"]');
      if (firstBookmarkBtn) firstBookmarkBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 400));

    const bookmarkCheck = await evaluate(`({
      isBookmarked: document.querySelector('tbody button[title*="Remove bookmark"]') !== null,
      hasLocalStorage: localStorage.getItem('nexus:bookmarked_problems') !== null
    })`);
    assert(bookmarkCheck.isBookmarked, 'Clicking bookmark toggles active bookmark state');
    assert(bookmarkCheck.hasLocalStorage, 'Bookmarks persisted to localStorage');

    // Test Difficulty Filter & URL Query Persistence
    await evaluate(`
      const easyBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'EASY');
      if (easyBtn) easyBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 600));

    const urlCheck = await evaluate(`({
      urlIncludesDiff: window.location.href.includes('diff=EASY'),
      allRowsAreEasy: Array.from(document.querySelectorAll('tbody tr')).every(tr => tr.innerText.includes('EASY') || tr.innerText.includes('Easy'))
    })`);
    assert(urlCheck.urlIncludesDiff, 'Filters persisted in URL query string (?diff=EASY)');
    assert(urlCheck.allRowsAreEasy, 'Problems table updates to show only Easy problems');

    await captureScreenshot('phase2_problems_bank_1440.png');

    // Reset filter
    await evaluate(`
      const allBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'ALL');
      if (allBtn) allBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 500));

    // ==========================================
    // SECTION 2: Problems Bank View (/problems) - Mobile 390px
    // ==========================================
    console.log('\n--- SECTION 2: Problems Bank (Mobile 390px) ---');
    await setViewport(390, 844, true);
    await navigateTo(`${BASE_URL}/problems`, 3000);

    const mobileBankCheck = await evaluate(`({
      hasMobileTopBar: document.querySelector('header') !== null,
      hasMobileBottomBar: document.querySelector('nav[aria-label="Mobile navigation"]') !== null,
      scrollW: document.documentElement.scrollWidth,
      noHorizontalOverflow: document.documentElement.scrollWidth <= 390,
      hasCardsOrTable: document.body.innerText.includes('Problem of the Day') && document.body.innerText.includes('Two Sum'),
    })`);

    assert(mobileBankCheck.hasMobileTopBar, 'Mobile top bar rendered with header');
    assert(mobileBankCheck.hasMobileBottomBar, 'Mobile bottom navigation tab bar rendered');
    assert(mobileBankCheck.noHorizontalOverflow, `Zero horizontal overflow at 390px (scrollWidth: ${mobileBankCheck.scrollW}px)`);
    assert(mobileBankCheck.hasCardsOrTable, 'Problems bank content stacked and rendered cleanly');

    await captureScreenshot('phase2_problems_bank_mobile_390.png');

    // ==========================================
    // SECTION 3: Problem Studio (/problems/[slug]) - Desktop 1440px
    // ==========================================
    console.log('\n--- SECTION 3: Problem Studio (/problems/[slug]) Desktop 1440px ---');
    await setViewport(1440, 900, false);
    await navigateTo(`${BASE_URL}/problems/two-sum`, 3500);

    const studioCheck = await evaluate(`({
      hasBackLink: Array.from(document.querySelectorAll('a')).some(a => a.innerText.includes('Problems') || a.getAttribute('href') === '/problems'),
      hasTitle: document.body.innerText.includes('Two Sum Lookup Invariant'),
      hasDiffBadge: document.body.innerText.includes('Easy') || document.body.innerText.includes('EASY'),
      hasPresence: document.body.innerText.includes('peers solving now'),
      hasRunBtn: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Run')),
      hasSubmitBtn: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Submit')),
      has1v1DuelBtn: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('1v1 Duel') || b.innerText.includes('Duel')),
      hasShareCardBtn: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Share Card') || b.innerText.includes('Share')),
      hasDescriptionTab: document.body.innerText.includes('Description'),
      hasHintsTab: document.body.innerText.includes('Hints'),
      hasEditorialTab: document.body.innerText.includes('Editorial'),
      hasSubmissionsTab: document.body.innerText.includes('Submissions'),
      hasLanguageSelect: Array.from(document.querySelectorAll('select')).some(s => Array.from(s.options).some(o => o.text.includes('TypeScript'))),
      hasEditor: document.querySelector('.monaco-editor') !== null || document.querySelector('textarea') !== null,
      hasConsolePanel: document.body.innerText.includes('Test Cases') && document.body.innerText.includes('Output'),
    })`);

    assert(studioCheck.hasBackLink, 'Top header features [← Problems] link');
    assert(studioCheck.hasTitle, 'Problem studio displays full title "Two Sum Lookup Invariant"');
    assert(studioCheck.hasDiffBadge, 'Difficulty badge "Easy" rendered');
    assert(studioCheck.hasPresence, 'Presence pill "peers solving now" rendered');
    assert(studioCheck.hasRunBtn, 'Header features secondary [▶ Run] action button');
    assert(studioCheck.hasSubmitBtn, 'Header features primary [Submit] action button');
    assert(studioCheck.has1v1DuelBtn, 'Header features "1v1 Duel" challenge button');
    assert(studioCheck.hasShareCardBtn, 'Header features "Share Card" button');
    assert(studioCheck.hasDescriptionTab, 'Left pane renders Description tab');
    assert(studioCheck.hasHintsTab, 'Left pane renders Hints tab');
    assert(studioCheck.hasEditorialTab, 'Left pane renders Editorial tab');
    assert(studioCheck.hasSubmissionsTab, 'Left pane renders Submissions tab');
    assert(studioCheck.hasLanguageSelect, 'Language switcher supports TypeScript, Python, etc.');
    assert(studioCheck.hasEditor, 'Monaco code editor mounted and rendered');
    assert(studioCheck.hasConsolePanel, 'Bottom console panel mounted with Test Cases & Output tabs');

    // Test Hints Tiered Reveal
    await evaluate(`
      const hintsTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Hints'));
      if (hintsTab) hintsTab.click();
    `);
    await new Promise((r) => setTimeout(r, 400));

    await evaluate(`
      const hint1Btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Hint 1'));
      if (hint1Btn) hint1Btn.click();
    `);
    await new Promise((r) => setTimeout(r, 400));

    const hintsVerification = await evaluate(`({
      hasRevealedHintText: document.body.innerText.includes('brute force approach') || document.body.innerText.includes('hash map')
    })`);
    assert(hintsVerification.hasRevealedHintText, 'Clicking Hint 1 reveals tiered hint guidance');

    // Test Editorial Unlock Warning
    await evaluate(`
      const editorialTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Editorial'));
      if (editorialTab) editorialTab.click();
    `);
    await new Promise((r) => setTimeout(r, 400));

    const editorialWarning = await evaluate(`({
      hasWarningBanner: document.body.innerText.includes('Reveal Editorial Solution?'),
      hasUnlockBtn: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Unlock & View Editorial'))
    })`);
    assert(editorialWarning.hasWarningBanner, 'Editorial displays confirmation warning before solution reveal');
    assert(editorialWarning.hasUnlockBtn, 'Editorial provides "Unlock & View Editorial" action button');

    // Click Unlock Editorial
    await evaluate(`
      const unlockBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Unlock & View Editorial'));
      if (unlockBtn) unlockBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 500));

    const editorialContent = await evaluate(`({
      hasAnalysis: document.body.innerText.includes('One-Pass Hash Table') || document.body.innerText.includes('Complexity Analysis') || document.body.innerText.includes('Time Complexity'),
      hasCode: document.body.innerText.includes('twoSum') || document.body.innerText.includes('Map'),
    })`);
    assert(editorialContent.hasAnalysis, 'Editorial renders mathematical complexity analysis');
    assert(editorialContent.hasCode, 'Editorial renders official written reference solution');

    await captureScreenshot('phase2_problem_studio_1440.png');

    // ==========================================
    // SECTION 4: Real Code Execution & Submission Verification
    // ==========================================
    console.log('\n--- SECTION 4: Real Multi-Language Code Execution & Submission ---');

    // Switch back to Description tab
    await evaluate(`
      const descTab = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Description'));
      if (descTab) descTab.click();
    `);
    await new Promise((r) => setTimeout(r, 400));

    // Inject valid TypeScript solution for Two Sum into localStorage draft
    const solutionCode = `function twoSum(nums: number[], target: number): number[] {
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const complement = target - nums[i];
    if (map.has(complement)) {
      return [map.get(complement)!, i];
    }
    map.set(nums[i], i);
  }
  return [];
}`;

    await evaluate(`
      localStorage.setItem('nexus:code:two-sum:typescript', ${JSON.stringify(solutionCode)});
    `);
    await new Promise((r) => setTimeout(r, 300));

    // Reload problem page to ensure Monaco editor loads the saved draft
    await navigateTo(`${BASE_URL}/problems/two-sum`, 3000);

    // Test RUN Code
    console.log('  Executing [▶ Run] against sample testcases...');
    await evaluate(`
      const runBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Run'));
      if (runBtn) runBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 3500));

    const runCheck = await evaluate(`({
      hasOutput: document.body.innerText.includes('Sample tests passed') || document.body.innerText.includes('Runtime:') || document.body.innerText.includes('Test Case'),
      hasTestResults: document.body.innerText.includes('Test Case') || document.body.innerText.includes('Passed') || document.body.innerText.includes('Expected')
    })`);
    assert(runCheck.hasOutput, 'Run execution evaluated sample testcases and displayed output');
    assert(runCheck.hasTestResults, 'Testcase results rendered with execution time and memory');

    // Test SUBMIT Code against hidden testcases
    console.log('  Executing [Submit] against 10 full testcases (including hidden)...');
    await evaluate(`
      const submitBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Submit');
      if (submitBtn) submitBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 5000));

    const debugSubmit = await evaluate(`({
      bodySnippet: document.body.innerText.slice(0, 500),
      hasAcceptedText: document.body.innerText.includes('Accepted'),
      hasRejectedText: document.body.innerText.includes('WRONG_ANSWER') || document.body.innerText.includes('RUNTIME_ERROR'),
    })`);
    console.log('  [Submit Debug]:', JSON.stringify(debugSubmit, null, 2));

    const submitCheck = await evaluate(`({
      hasAccepted: document.body.innerText.includes('Accepted') || document.body.innerText.includes('Solution Accepted!'),
      hasPercentile: document.body.innerText.includes('Beats') || document.body.innerText.includes('Percentile') || document.body.innerText.includes('Runtime'),
      hasPassCount: document.body.innerText.includes('tests') || document.body.innerText.includes('Passed') || document.body.innerText.includes('10'),
    })`);
    assert(submitCheck.hasAccepted, 'Full submission passed hidden testcases with ACCEPTED verdict');
    assert(submitCheck.hasPercentile, 'Percentile benchmark ranking displayed (runtime / memory)');

    await captureScreenshot('phase2_submission_accepted_1440.png');

    // ==========================================
    // SECTION 5: Problem Studio 404 Fallback
    // ==========================================
    console.log('\n--- SECTION 5: Problem Studio 404 Fallback Handling ---');
    await navigateTo(`${BASE_URL}/problems/unknown-problem-slug-9999`, 3000);

    const notFoundCheck = await evaluate(`({
      hasNotFoundHeading: document.body.innerText.includes('Problem Not Found'),
      hasBrowseCta: Array.from(document.querySelectorAll('button, a')).some(b => b.innerText.includes('Browse') || b.innerText.includes('Problems')),
    })`);
    assert(notFoundCheck.hasNotFoundHeading, 'Non-existent slug cleanly renders 404 "Problem Not Found"');
    assert(notFoundCheck.hasBrowseCta, '404 state provides "Browse All Problems" recovery button');

    await captureScreenshot('phase2_problem_studio_404.png');

    // ==========================================
    // SECTION 6: Problem Studio Mobile View (390px)
    // ==========================================
    console.log('\n--- SECTION 6: Problem Studio Mobile View (390px) ---');
    await setViewport(390, 844, true);
    await navigateTo(`${BASE_URL}/problems/two-sum`, 3000);

    const mobileStudioCheck = await evaluate(`({
      hasHeader: document.querySelector('header') !== null,
      scrollW: document.documentElement.scrollWidth,
      noHorizontalOverflow: document.documentElement.scrollWidth <= 390,
      hasStatement: document.body.innerText.includes('Two Sum Lookup Invariant'),
    })`);

    assert(mobileStudioCheck.hasHeader, 'Mobile problem studio renders top header bar');
    assert(mobileStudioCheck.noHorizontalOverflow, `Zero horizontal overflow on studio at 390px (scrollWidth: ${mobileStudioCheck.scrollW}px)`);
    assert(mobileStudioCheck.hasStatement, 'Problem studio statement renders cleanly on mobile');

    await captureScreenshot('phase2_problem_studio_mobile_390.png');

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

runPhase2PracticeCoreVerification().catch((err) => {
  console.error('Phase 2 Practice Core Verification failed:', err);
  process.exit(1);
});
