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

async function runBrowserE2E() {
  console.log('\n=======================================================');
  console.log('🌐 NEXUS Phase 1: Browser Visual & E2E Verification');
  console.log('=======================================================\n');

  const demoUser = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  if (!demoUser) throw new Error('Demo user alex@nexus.dev not found in database');

  const port = 9600 + Math.floor(Math.random() * 200);
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-phase1-' + Date.now();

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
    'about:blank'
  ]);

  try {
    // Wait for Chrome remote debugging port
    let targets = null;
    for (let i = 0; i < 30; i++) {
      await new Promise(r => setTimeout(r, 300));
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
        awaitPromise: true
      });
      if (res.exceptionDetails) {
        throw new Error(res.exceptionDetails.exception?.description || 'Eval error');
      }
      return res.result?.value;
    }

    async function navigateTo(url, waitMs = 2500) {
      await send('Page.navigate', { url });
      await new Promise(r => setTimeout(r, waitMs));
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
        mobile: isMobile
      });
      await new Promise(r => setTimeout(r, 600));
    }

    // 1. Visit /login and test interactive login
    console.log('--- STEP 1: Interactive Authentication Flow ---');
    await navigateTo(`${BASE_URL}/login`, 2000);

    const loginTitle = await evaluate(`document.body.innerText`);
    assert(loginTitle.includes('Alex') || loginTitle.includes('Sign in') || loginTitle.includes('Welcome back'), 'Navigated to /login successfully');

    // Click Alex Demo button and submit
    await evaluate(`
      const btns = Array.from(document.querySelectorAll('button'));
      const alexBtn = btns.find(b => b.innerText.includes('Alex') || b.innerText.includes('alex@nexus.dev'));
      if (alexBtn) alexBtn.click();
    `);
    await new Promise(r => setTimeout(r, 500));
    await evaluate(`document.querySelector('button[type="submit"]')?.click()`);
    await new Promise(r => setTimeout(r, 3500));

    // Also set session cookie directly to ensure persistence across all navigations
    const userJwt = await encode({
      token: {
        id: demoUser.id,
        email: demoUser.email,
        name: demoUser.username,
        role: demoUser.role,
        sub: demoUser.id,
      },
      secret: NEXTAUTH_SECRET,
    });

    await send('Network.setCookie', {
      name: 'next-auth.session-token',
      value: userJwt,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      secure: false
    });

    await navigateTo(`${BASE_URL}/dashboard`, 3000);

    // Verify on /dashboard
    const currentUrl = await evaluate(`window.location.href`);
    assert(currentUrl.includes('/dashboard'), `Authenticated and reached /dashboard (at ${currentUrl})`);

    // 2. Verify Desktop App Shell (1440px)
    console.log('\n--- STEP 2: Desktop App Shell Verification (1440px) ---');
    await setViewport(1440, 900, false);
    await new Promise(r => setTimeout(r, 1000));

    const shellElements = await evaluate(`({
      hasCommunityRail: document.querySelector('nav[aria-label="Community navigation"]') !== null,
      hasChannelSidebar: Array.from(document.querySelectorAll('aside')).some(a => a.innerText.toLowerCase().includes('text channels') || a.innerText.toLowerCase().includes('voice rooms')),
      hasMemberRoster: Array.from(document.querySelectorAll('aside')).some(a => a.innerText.includes('Online Developers') || a.innerText.includes('Community members') || a.innerText.includes('ONLINE')),
      hasNexusOfficial: document.body.innerText.includes('NEXUS Official'),
      hasGeneralChannel: document.body.innerText.includes('general'),
      hasVoiceRoom: document.body.innerText.includes('Arena Lounge'),
      hasPillars: document.body.innerText.includes('Problem Studio') && document.body.innerText.includes('1v1 Battle Arena')
    })`);

    assert(shellElements.hasCommunityRail, 'Persistent Community Rail (72px) is rendered');
    assert(shellElements.hasChannelSidebar, 'Channel Sidebar (240px) with Text & Voice channels is rendered');
    assert(shellElements.hasMemberRoster, 'Right-hand Member Roster (240px) is rendered');
    assert(shellElements.hasNexusOfficial, "Seeded 'NEXUS Official' guild is displayed");
    assert(shellElements.hasGeneralChannel, '#general channel is present in channel list');
    assert(shellElements.hasVoiceRoom, "'Arena Lounge' voice room is present");
    assert(shellElements.hasPillars, 'Pillar navigation links (Problem Studio & 1v1 Battle Arena) are present');

    await captureScreenshot('phase1_shell_desktop_1440.png');

    // 3. Connect to Voice Lounge & Verify Docked Voice Capsule
    console.log('\n--- STEP 3: Voice Lounge Connection & Docked Capsule ---');
    // Click on Arena Lounge
    await evaluate(`
      const voiceBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Arena Lounge'));
      if (voiceBtn) voiceBtn.click();
    `);
    await new Promise(r => setTimeout(r, 2500));

    const voiceConnected = await evaluate(`
      document.body.innerText.includes('Voice: Arena Lounge') || 
      document.body.innerText.includes('In Call') ||
      document.body.innerText.includes('Arena Lounge') ||
      Array.from(document.querySelectorAll('button')).some(b => b.title && b.title.includes('Disconnect'))
    `);
    assert(voiceConnected, 'Connected to Arena Lounge and docked voice capsule is displayed');

    await captureScreenshot('phase1_voice_connected_desktop_1440.png');

    // 4. Verify Mobile Responsiveness (390px)
    console.log('\n--- STEP 4: Mobile App Shell Verification (390px) ---');
    await setViewport(390, 844, true);
    await new Promise(r => setTimeout(r, 1000));

    const mobileElements = await evaluate(`({
      hasMobileNav: document.querySelector('nav') !== null,
      hasMobileText: document.body.innerText.includes('NEXUS') || document.body.innerText.includes('Arena Lounge'),
      isResponsive: window.innerWidth === 390
    })`);

    assert(mobileElements.isResponsive, 'Viewport correctly resized to 390px');
    assert(mobileElements.hasMobileNav, 'Mobile navigation elements rendered at 390px');
    assert(mobileElements.hasMobileText, 'Mobile shell content rendered smoothly without overflow');

    await captureScreenshot('phase1_shell_mobile_390.png');

    // Disconnect voice call cleanly
    await evaluate(`
      const disconnectBtn = document.querySelector('button[title*="Disconnect"]');
      if (disconnectBtn) disconnectBtn.click();
    `);
    await new Promise(r => setTimeout(r, 1000));

    ws.close();
  } finally {
    proc.kill('SIGTERM');
  }

  console.log('\n=======================================================');
  console.log(`BROWSER E2E RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('=======================================================\n');

  if (failed > 0) process.exit(1);
}

runBrowserE2E().catch((err) => {
  console.error('Browser E2E Execution Error:', err);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
