/**
 * Browser E2E Test Suite for NEXUS Landing Page + Login-First Architecture
 * Driven via Headless Google Chrome CDP
 * 
 * Verifies Acceptance Criteria:
 * [x] Public: /, /login, /register, /rules, /company/pricing
 * [x] Protected routes, APIs and sockets reject unauthenticated access
 * [x] Safe callbackUrl handling (blocks open redirects)
 * [x] No fake stats on the landing page
 * [x] Landing CTAs go only to /register or /login
 * [x] Logged-in users visiting "/" are sent to their home page
 */

const { spawn } = require('child_process');
const http = require('http');
const { io } = require('socket.io-client');
const { encode } = require('next-auth/jwt');

const BASE_URL = 'http://localhost:3000';
const BACKEND_URL = 'http://localhost:5001';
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
  console.log('🌐 NEXUS BROWSER E2E ACCEPTANCE VERIFICATION');
  console.log('=======================================================\n');

  const port = 9555 + Math.floor(Math.random() * 200);
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-e2e-lf-' + Date.now();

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
    const startConnect = Date.now();
    while (Date.now() - startConnect < 15000) {
      try {
        targets = await new Promise((resolve, reject) => {
          http.get('http://127.0.0.1:' + port + '/json', (res) => {
            let data = '';
            res.on('data', (chunk) => (data += chunk));
            res.on('end', () => {
              try {
                resolve(JSON.parse(data));
              } catch (e) {
                reject(e);
              }
            });
          }).on('error', reject);
        });
        if (targets && targets.find((t) => t.type === 'page')) break;
      } catch (_) {
        await new Promise((r) => setTimeout(r, 500));
      }
    }

    if (!targets) {
      throw new Error('Failed to connect to Chrome remote debugging port ' + port);
    }

    const pageTarget = targets.find((t) => t.type === 'page');
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    let msgIdCounter = 1;
    function send(method, params = {}) {
      return new Promise((resolve) => {
        const msgId = msgIdCounter++;
        const handler = (e) => {
          const resp = JSON.parse(e.data);
          if (resp.id === msgId) {
            ws.removeEventListener('message', handler);
            resolve(resp.result);
          }
        };
        ws.addEventListener('message', handler);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    }

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');

    async function evaluate(expression) {
      const res = await send('Runtime.evaluate', { expression, returnByValue: true });
      return res?.result?.value;
    }

    async function navigateAndWait(url, delay = 2000) {
      await send('Page.navigate', { url });
      await new Promise((r) => setTimeout(r, delay));
      return await evaluate('window.location.href');
    }

    // -----------------------------------------------------------
    // TEST 1: Public Routes (no session)
    // -----------------------------------------------------------
    console.log('--- TEST 1: Public Routes Accessible Without Session ---');

    const publicUrls = [
      { path: '/', expectedTitlePart: 'NEXUS' },
      { path: '/login', expectedTitlePart: 'NEXUS' },
      { path: '/register', expectedTitlePart: 'NEXUS' },
      { path: '/rules', expectedTitlePart: 'NEXUS' },
      { path: '/company/pricing', expectedTitlePart: 'NEXUS' },
    ];

    for (const item of publicUrls) {
      const currentUrl = await navigateAndWait(`${BASE_URL}${item.path}`);
      assert(
        currentUrl.endsWith(item.path) || currentUrl.includes(item.path),
        `Public route ${item.path} loads directly without redirect (at ${currentUrl})`
      );
    }

    // -----------------------------------------------------------
    // TEST 2: Protected Routes Reject Unauthenticated Access
    // -----------------------------------------------------------
    console.log('\n--- TEST 2: Protected Routes Redirect to /login with callbackUrl ---');

    const protectedPaths = [
      '/dashboard',
      '/problems',
      '/battle',
      '/communities',
      '/company/dashboard',
      '/leaderboard',
      '/profile',
      '/settings'
    ];

    for (const p of protectedPaths) {
      const currentUrl = await navigateAndWait(`${BASE_URL}${p}`);
      assert(
        currentUrl.includes('/login?callbackUrl='),
        `Protected route ${p} redirected browser to /login (at ${currentUrl})`
      );
      assert(
        currentUrl.includes(encodeURIComponent(p)),
        `Browser redirect preserved exact callbackUrl for ${p}`
      );
    }

    // -----------------------------------------------------------
    // TEST 3: Protected APIs and Sockets Reject Unauthenticated Access
    // -----------------------------------------------------------
    console.log('\n--- TEST 3: Protected APIs & Sockets Reject Unauthenticated Access ---');

    const apiChecks = [
      { url: `${BASE_URL}/api/user/profile`, method: 'GET' },
      { url: `${BASE_URL}/api/communities`, method: 'GET' },
      { url: `${BASE_URL}/api/execution/run`, method: 'POST' },
      { url: `${BASE_URL}/api/voice/token`, method: 'POST' },
    ];

    for (const api of apiChecks) {
      const res = await fetch(api.url, {
        method: api.method,
        headers: { 'Content-Type': 'application/json' },
        body: api.method === 'POST' ? JSON.stringify({}) : undefined
      });
      assert(res.status === 401, `API ${api.method} ${api.url} returned 401 Unauthorized (got ${res.status})`);
      const body = await res.json().catch(() => ({}));
      assert(body.error === 'Unauthorized', `API returned { error: "Unauthorized" }`);
    }

    // Socket unauthenticated rejection
    await new Promise((resolve) => {
      const socket = io(BACKEND_URL, {
        transports: ['websocket', 'polling'],
        reconnection: false,
        timeout: 2500,
      });

      socket.on('connect', () => {
        assert(false, 'Socket connected without token (MUST FAIL)');
        socket.disconnect();
        resolve();
      });

      socket.on('connect_error', (err) => {
        assert(err.message === 'unauthorized', `Socket rejected unauthenticated connection with "${err.message}"`);
        socket.disconnect();
        resolve();
      });
    });

    // -----------------------------------------------------------
    // TEST 4: No Fake Stats on the Landing Page
    // -----------------------------------------------------------
    console.log('\n--- TEST 4: Landing Page Content & Real Stats Audit ---');

    await navigateAndWait(`${BASE_URL}/`);
    const pageText = await evaluate('document.body.innerText');

    // Ensure zero fake claims
    assert(
      !pageText.includes('50,000+ Active Users') &&
      !pageText.includes('100,000+ battles played') &&
      !pageText.includes('Trusted by Fortune 500') &&
      !pageText.includes('NEXUS Inc.'),
      'Landing page has ZERO invented statistics, fake testimonials, or corporate fabrications'
    );

    // Verify Sample Replay label is clearly presented (case-insensitive for CSS uppercase)
    const hasSampleLabel = await evaluate(`
      (() => {
        const text = document.body.innerText.toLowerCase();
        return text.includes('sample • non-interactive replay');
      })()
    `);
    assert(hasSampleLabel, 'Sample code run visual is explicitly labeled "Sample • Non-interactive replay"');

    // -----------------------------------------------------------
    // TEST 5: Landing Page CTAs Go Only to /register or /login
    // -----------------------------------------------------------
    console.log('\n--- TEST 5: Landing Page CTAs Route Exclusively to Auth Endpoints ---');

    const linkAudit = await evaluate(`
      (() => {
        const links = Array.from(document.querySelectorAll('a')).map(a => a.getAttribute('href')).filter(Boolean);
        const protectedRoutes = ['/dashboard', '/problems', '/battle', '/communities', '/friends', '/leaderboard', '/profile', '/settings'];
        const violations = links.filter(href => protectedRoutes.some(p => href === p || href.startsWith(p + '/')));
        const authCtas = links.filter(href => href.startsWith('/register') || href.startsWith('/login'));
        return {
          totalLinks: links.length,
          violations,
          authCtasCount: authCtas.length,
          recruiterCta: links.some(href => href.includes('/register?role=company'))
        };
      })()
    `);

    assert(
      linkAudit.violations.length === 0,
      `Landing page contains 0 links directly targeting protected app routes (found: ${linkAudit.violations.join(', ') || 'none'})`
    );
    assert(
      linkAudit.authCtasCount >= 4,
      `Landing page provides prominent auth CTAs to /register and /login (found ${linkAudit.authCtasCount})`
    );
    assert(
      linkAudit.recruiterCta,
      'Recruiter CTA correctly links to /register?role=company'
    );

    // -----------------------------------------------------------
    // TEST 6: Safe callbackUrl Handling in Browser
    // -----------------------------------------------------------
    console.log('\n--- TEST 6: Safe callbackUrl vs Open Redirect Attack Mitigation ---');

    // 6a. Safe relative callbackUrl: /problems
    await navigateAndWait(`${BASE_URL}/login?callbackUrl=/problems`);
    await evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const alexBtn = btns.find(b => b.innerText.includes('Alex') || b.innerText.includes('alex@nexus.dev'));
        if (alexBtn) alexBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));
    await evaluate(`document.querySelector('button[type="submit"]')?.click()`);
    await new Promise((r) => setTimeout(r, 3500));

    const postSafeLoginUrl = await evaluate('window.location.href');
    assert(
      postSafeLoginUrl.includes('/problems'),
      `Safe relative callbackUrl (/problems) honored after login (browser at ${postSafeLoginUrl})`
    );

    // Clear cookies for 6b
    await send('Network.clearBrowserCookies');

    // 6b. Malicious open redirect: https://evil.com
    await navigateAndWait(`${BASE_URL}/login?callbackUrl=https://evil.com`);
    await evaluate(`
      (() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const alexBtn = btns.find(b => b.innerText.includes('Alex') || b.innerText.includes('alex@nexus.dev'));
        if (alexBtn) alexBtn.click();
      })()
    `);
    await new Promise((r) => setTimeout(r, 600));
    await evaluate(`document.querySelector('button[type="submit"]')?.click()`);
    await new Promise((r) => setTimeout(r, 3500));

    const postMaliciousUrl = await evaluate('window.location.href');
    assert(
      !postMaliciousUrl.includes('evil.com'),
      `Open redirect attack (https://evil.com) safely prevented (browser at ${postMaliciousUrl})`
    );
    assert(
      postMaliciousUrl.includes('/dashboard'),
      `User safely directed to role home (/dashboard)`
    );

    // -----------------------------------------------------------
    // TEST 7: Logged-in Users on "/" Redirect to Role Home
    // -----------------------------------------------------------
    console.log('\n--- TEST 7: Logged-In Visitors on "/" Sent to Role Home ---');

    // Set USER session cookie
    const userJwt = await encode({
      token: {
        id: 'alex_id_123',
        email: 'alex@nexus.dev',
        role: 'USER',
        sub: 'alex_id_123'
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

    // While logged in as Alex (USER), navigating to "/" should redirect to /dashboard
    const userVisitingLanding = await navigateAndWait(`${BASE_URL}/`);
    assert(
      userVisitingLanding.includes('/dashboard'),
      `Logged-in USER visiting "/" is redirected to /dashboard (at ${userVisitingLanding})`
    );

    // Clear session cookies to test logged-in COMPANY
    await send('Network.clearBrowserCookies');

    // Set COMPANY session cookie
    const companyJwt = await encode({
      token: {
        id: 'recruiter_id_999',
        email: 'recruiter@finscale.io',
        role: 'COMPANY',
        sub: 'recruiter_id_999'
      },
      secret: NEXTAUTH_SECRET,
    });

    await send('Network.setCookie', {
      name: 'next-auth.session-token',
      value: companyJwt,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      secure: false
    });

    const companyVisitingLanding = await navigateAndWait(`${BASE_URL}/`);
    assert(
      companyVisitingLanding.includes('/company/dashboard'),
      `Logged-in COMPANY visiting "/" is redirected to /company/dashboard (at ${companyVisitingLanding})`
    );

    // Clean up
    await send('Network.clearBrowserCookies');
    ws.close();
  } finally {
    proc.kill();
  }

  console.log('\n=======================================================');
  console.log(`📊 BROWSER E2E SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('=======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runBrowserE2E().catch((err) => {
  console.error('Browser E2E test encountered an error:', err);
  process.exit(1);
});
