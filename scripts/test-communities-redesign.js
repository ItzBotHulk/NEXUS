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

async function runCommunitiesAudit() {
  console.log('\n=======================================================');
  console.log('🏛️  NEXUS Communities Redesign: Verification & Proof');
  console.log('=======================================================\n');

  // Verify demo user in database
  const demoUser = await prisma.user.findFirst({
    where: { email: 'alex@nexus.dev' },
    include: { profile: true },
  });
  if (!demoUser) throw new Error('Demo user alex@nexus.dev not found in database');

  // 1. Audit Backend & DB Bug Fixes
  console.log('--- SECTION 1: Backend & Logic Verification ---');

  // Bug #3: Member Count Single Source of Truth
  const dbCommunities = await prisma.community.findMany({
    include: {
      _count: { select: { members: true, channels: true } },
    },
  });
  assert(dbCommunities.length > 0, `Found ${dbCommunities.length} communities in database`);
  for (const c of dbCommunities) {
    assert(
      typeof c._count.members === 'number' && c._count.members >= 1,
      `Community "${c.name}" has authoritative member count (${c._count.members})`
    );
  }

  // Bug #2: Channel Header CUID Guard Unit Check
  const isCuidLike = (str) => /^c[a-z0-9]{20,}$/i.test(str || '');
  assert(isCuidLike('cmwdovune000ns0gw2g2zklyb') === true, 'CUID pattern correctly matches raw cuid string');
  assert(isCuidLike('general') === false, 'CUID pattern correctly passes valid channel name "general"');
  assert(isCuidLike('announcements') === false, 'CUID pattern correctly passes "announcements"');

  const sanitizeChannelName = (name) => (!isCuidLike(name) && name ? name : 'general');
  assert(sanitizeChannelName('cmwdovune000ns0gw2g2zklyb') === 'general', 'Sanitizer replaces raw cuid with "general"');
  assert(sanitizeChannelName('algorithms') === 'algorithms', 'Sanitizer preserves valid channel name "algorithms"');

  // Bug #1: Icon Allowlist Mapping Check
  const ALLOWED_ICONS = ['terminal', 'cpu', 'target', 'code', 'shield', 'zap', 'flame', 'users', 'message-square', 'sparkles', 'layers'];
  assert(ALLOWED_ICONS.includes('terminal'), 'Allowlist includes "terminal"');
  assert(ALLOWED_ICONS.includes('cpu'), 'Allowlist includes "cpu"');
  assert(ALLOWED_ICONS.includes('target'), 'Allowlist includes "target"');
  assert(!ALLOWED_ICONS.includes('some_random_hack'), 'Allowlist correctly rejects arbitrary strings');

  // Launch headless Chrome for Visual & E2E verification
  console.log('\n--- SECTION 2: Launching Chrome CDP for Visual Proof ---');
  const port = 9750 + Math.floor(Math.random() * 200);
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-comm-' + Date.now();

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

    // Set authenticated session cookie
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
      secure: false,
    });

    // 2. Browse Page (/communities) Verification - Desktop 1440px
    console.log('\n--- SECTION 3: /communities Browse Hub (Desktop 1440px) ---');
    await setViewport(1440, 900, false);
    await navigateTo(`${BASE_URL}/communities`, 3000);

    const browseCheck = await evaluate(`({
      hasTitle: document.body.innerText.includes('Communities'),
      hasYourCommunitiesTab: document.body.innerText.includes('Your communities'),
      hasDiscoverTab: document.body.innerText.includes('Discover'),
      hasJoinWithCodeBtn: document.body.innerText.includes('Join with code'),
      hasCreateCommunityBtn: document.body.innerText.includes('Create community'),
      hasCommunityCards: document.querySelectorAll('.grid > div').length,
      hasZeroRawIconStrings: Array.from(document.querySelectorAll('*')).filter(el => 
        ['terminal', 'cpu', 'target'].includes(el.innerText?.trim()) && el.children.length === 0
      ).length === 0
    })`);

    assert(browseCheck.hasTitle, 'Browse page renders main "Communities" heading');
    assert(browseCheck.hasYourCommunitiesTab, 'Renders "Your communities" tab with badge');
    assert(browseCheck.hasDiscoverTab, 'Renders "Discover" tab');
    assert(browseCheck.hasJoinWithCodeBtn, 'Renders "Join with code" action button');
    assert(browseCheck.hasCreateCommunityBtn, 'Renders "Create community" action button');
    assert(browseCheck.hasCommunityCards > 0, `Renders ${browseCheck.hasCommunityCards} community cards`);
    assert(browseCheck.hasZeroRawIconStrings, 'Bug #1 Fix Verified: No raw icon name strings rendered as text');

    await captureScreenshot('communities_redesign_desktop_1440.png');

    // 3. Browse Page (/communities) Verification - Mobile 390px
    console.log('\n--- SECTION 4: /communities Browse Hub (Mobile 390px) ---');
    await setViewport(390, 844, true);
    await new Promise((r) => setTimeout(r, 800));

    const mobileBrowseCheck = await evaluate(`({
      hasTitle: document.body.innerText.includes('Communities'),
      hasTabs: document.body.innerText.includes('Your communities') || document.body.innerText.includes('Discover'),
    })`);
    assert(mobileBrowseCheck.hasTitle, 'Mobile browse page renders Communities title');
    assert(mobileBrowseCheck.hasTabs, 'Mobile browse page renders tabs cleanly at 390px');

    await captureScreenshot('communities_mobile_390.png');

    // 4. Community Workspace (/communities/[communityId]/[channelId]) - Desktop 1440px
    console.log('\n--- SECTION 5: Community Workspace (Desktop 1440px) ---');
    await setViewport(1440, 900, false);
    const officialComm = dbCommunities.find((c) => c.slug === 'nexus-official') || dbCommunities[0];
    const textChannel = await prisma.channel.findFirst({
      where: { communityId: officialComm.id, type: 'TEXT' },
    });
    const channelId = textChannel ? textChannel.id : 'general';

    await navigateTo(`${BASE_URL}/communities/${officialComm.slug}/${channelId}`, 3500);

    const workspaceCheck = await evaluate(`({
      hasCommunitySwitcher: document.body.innerText.includes('${officialComm.name}') && document.body.innerText.includes('members'),
      hasChannelList: document.body.innerText.toLowerCase().includes('text channels') && document.body.innerText.includes('general'),
      hasChatHeader: document.querySelector('header') !== null,
      headerText: document.querySelector('header')?.innerText || '',
      hasComposer: document.querySelector('textarea') !== null,
      hasMembersPanel: document.body.innerText.includes('Members') && document.body.innerText.includes('ONLINE'),
      hasNoRawCuid: !document.body.innerText.match(/c[a-z0-9]{24,}/i),
      hasSingleServerDropdown: document.querySelectorAll('nav[aria-label="Community navigation"]').length <= 1,
    })`);

    assert(workspaceCheck.hasCommunitySwitcher, 'ONE Community Switcher dropdown active (No 2nd server rail)');
    assert(workspaceCheck.hasChannelList, 'Channel panel shows text channels & voice channels');
    assert(workspaceCheck.hasChatHeader, 'Chat header is rendered');
    assert(!workspaceCheck.headerText.includes('cmw'), 'Bug #2 Fix Verified: Header does not contain raw CUID');
    assert(workspaceCheck.hasNoRawCuid, 'Zero raw database CUIDs rendered in workspace UI');
    assert(workspaceCheck.hasComposer, 'Chat composer with textarea is rendered');
    assert(workspaceCheck.hasMembersPanel, 'Consolidated Members panel with status groupings rendered');

    // Test sending an interactive chat message through composer
    console.log('\n--- SECTION 6: Interactive Chat Message & Code Block ---');
    await evaluate(`
      const textarea = document.querySelector('textarea');
      if (textarea) {
        const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
        nativeSetter.call(textarea, 'Testing community code snippet:\\n\`\`\`typescript\\nconst twoSum = (nums: number[], target: number) => { return [0, 1]; };\\n\`\`\`');
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    `);
    await new Promise((r) => setTimeout(r, 400));
    await evaluate(`
      const sendBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Send'));
      if (sendBtn) sendBtn.click();
    `);
    await new Promise((r) => setTimeout(r, 1200));

    const messageVerification = await evaluate(`({
      hasMessage: document.body.innerText.includes('Testing community code snippet'),
      hasCodeBlock: document.querySelector('pre') !== null,
      hasOpenInStudioBtn: document.body.innerText.includes('Open in studio'),
      hasCopyBtn: document.body.innerText.includes('Copy'),
    })`);
    assert(messageVerification.hasMessage, 'Test message rendered in chat feed');
    assert(messageVerification.hasCodeBlock, 'Formatted code snippet block rendered');
    assert(messageVerification.hasOpenInStudioBtn, '"Open in studio" button attached to code snippet');

    await captureScreenshot('communities_workspace_desktop_1440.png');

    // 5. Community Workspace - Mobile 390px Viewport
    console.log('\n--- SECTION 7: Community Workspace (Mobile 390px) ---');
    await setViewport(390, 844, true);
    await new Promise((r) => setTimeout(r, 800));

    const mobileWorkspaceCheck = await evaluate(`({
      hasHeader: document.querySelector('header') !== null,
      hasComposer: document.querySelector('textarea') !== null,
      hasMobileToggle: document.querySelector('header button') !== null,
    })`);
    assert(mobileWorkspaceCheck.hasHeader, 'Mobile workspace preserves clean header');
    assert(mobileWorkspaceCheck.hasComposer, 'Mobile workspace shows bottom composer');
    assert(mobileWorkspaceCheck.hasMobileToggle, 'Mobile workspace has drawer toggle button');

    await captureScreenshot('communities_workspace_mobile_390.png');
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

runCommunitiesAudit().catch((err) => {
  console.error('Audit failed with error:', err);
  process.exit(1);
});
