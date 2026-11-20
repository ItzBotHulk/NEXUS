const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');
const io = require('socket.io-client');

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
  console.log('🏛️  CodeQuest Phase 1: Identity, Profile & Settings');
  console.log('=======================================================\n');

  const testUser = await prisma.user.findUnique({
    where: { email: 'alex@nexus.dev' },
    include: { profile: true },
  });
  assert(!!testUser, 'Test user alex@nexus.dev exists');

  // ==========================================
  // SECTION 1: Identity & Profile Endpoints
  // ==========================================
  console.log('\n--- SECTION 1: Identity Projection & Profile Endpoints ---');

  // 1.1 Public User Projection
  const resProj = await fetch(`${BASE_BACKEND}/api/user/projection/${testUser.username}`);
  assert(resProj.status === 200, 'GET /api/user/projection/:username returns 200');
  const proj = await resProj.json();
  assert(proj.id === testUser.id, 'Projection contains canonical user id');
  assert(proj.username === testUser.username, 'Projection contains username');
  assert(typeof proj.displayName === 'string' && proj.displayName.length > 0, 'Projection contains displayName (never empty)');
  assert(typeof proj.rating === 'number', 'Projection contains rating');
  assert(typeof proj.tier === 'string', 'Projection contains platform tier');
  assert(Array.isArray(proj.badges), 'Projection contains badges array');

  // 1.2 Socket.io Realtime Listener for user:updated
  console.log('\nConnecting socket.io client to listen for user:updated event...');
  const socket = io(BASE_BACKEND, {
    transports: ['websocket'],
    forceNew: true,
  });

  let socketUpdatedReceived = null;
  socket.on('user:updated', (data) => {
    socketUpdatedReceived = data;
  });

  await new Promise((r) => setTimeout(r, 1000));

  // 1.3 Update Profile via PUT /api/user/profile
  const updatePayload = {
    displayName: 'Alex Mercer (Lead)',
    bio: 'Systems engineer & competitive algorithmic competitor on CodeQuest.',
    college: 'MIT',
    gradYear: 2026,
    githubUrl: 'https://github.com/alex-mercer',
    linkedinUrl: 'https://linkedin.com/in/alex-mercer',
    portfolioUrl: 'https://alexmercer.dev',
    isPublic: true,
    getScouted: true,
    allowDuelRequests: 'FRIENDS',
    theme: 'DARK',
    editorKeybinding: 'VIM',
    editorTabSize: 2,
    editorFontSize: 14,
  };

  const resUpdate = await fetch(`${BASE_BACKEND}/api/user/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'x-user-email': testUser.email,
    },
    body: JSON.stringify(updatePayload),
  });
  assert(resUpdate.status === 200, 'PUT /api/user/profile returns 200');
  const updatedData = await resUpdate.json();
  assert(updatedData.success === true, 'Update returns success true');
  assert(updatedData.user.displayName === 'Alex Mercer (Lead)', 'User displayName persisted in database');
  assert(updatedData.profile.college === 'MIT', 'Profile college persisted in database');
  assert(updatedData.profile.editorKeybinding === 'VIM', 'Editor preference persisted in database');

  // Verify socket event was emitted
  await new Promise((r) => setTimeout(r, 500));
  assert(!!socketUpdatedReceived, 'Server emitted user:updated realtime socket event');
  if (socketUpdatedReceived) {
    assert(socketUpdatedReceived.displayName === 'Alex Mercer (Lead)', 'Realtime event contains new displayName');
  }

  // 1.4 Avatar Upload, EXIF Stripping & 256/512 Resizing
  console.log('\nTesting Avatar Upload & Server-side Image Processing...');
  // 1x1 transparent png pixel in base64
  const samplePngBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  const resAvatar = await fetch(`${BASE_BACKEND}/api/user/avatar`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-email': testUser.email,
    },
    body: JSON.stringify({ imageBase64: samplePngBase64 }),
  });
  assert(resAvatar.status === 200, 'POST /api/user/avatar returns 200');
  const avatarResult = await resAvatar.json();
  assert(avatarResult.success === true, 'Avatar response success is true');
  assert(avatarResult.avatarUrl.includes('_512.webp'), 'Avatar URL points to 512px optimized WebP');
  assert(typeof avatarResult.avatarVersion === 'number' && avatarResult.avatarVersion > 1, 'Avatar version incremented for cache busting');

  // Verify files exist on disk
  const avatarPath256 = path.resolve('public/uploads/avatars', `${testUser.id}_256.webp`);
  const avatarPath512 = path.resolve('public/uploads/avatars', `${testUser.id}_512.webp`);
  assert(fs.existsSync(avatarPath256), 'Disk file 256x256 WebP created');
  assert(fs.existsSync(avatarPath512), 'Disk file 512x512 WebP created');

  // 1.5 Public Profile Endpoint with Privacy Handling
  console.log('\nTesting Public Profile Endpoint & Privacy Gating...');
  const resPublic = await fetch(`${BASE_BACKEND}/api/user/public/${testUser.username}`);
  assert(resPublic.status === 200, 'GET /api/user/public/:username returns 200');
  const publicData = await resPublic.json();
  assert(publicData.isPrivate === false, 'Profile is public by default');
  assert(publicData.user.displayName === 'Alex Mercer (Lead)', 'Public profile reflects updated displayName');
  assert(publicData.stats.totalSolved >= 0, 'Public profile includes total solved metric');
  assert(typeof publicData.heatmap === 'object', 'Public profile includes activity heatmap dictionary');

  // Toggle privacy to private and test non-owner view
  await fetch(`${BASE_BACKEND}/api/user/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-user-email': testUser.email },
    body: JSON.stringify({ isPublic: false }),
  });

  const resPrivate = await fetch(`${BASE_BACKEND}/api/user/public/${testUser.username}`, {
    headers: { 'x-user-email': 'other_user@nexus.dev' },
  });
  const privateData = await resPrivate.json();
  assert(privateData.isPrivate === true, 'Privacy Gate: Private profile returns isPrivate=true to other users');
  assert(privateData.message === 'This profile is private.', 'Privacy message returned');

  // Restore isPublic: true
  await fetch(`${BASE_BACKEND}/api/user/profile`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'x-user-email': testUser.email },
    body: JSON.stringify({ isPublic: true }),
  });

  socket.disconnect();

  // ==========================================
  // SECTION 2: Browser Verification via Chrome CDP
  // ==========================================
  console.log('\n--- SECTION 2: Browser Verification & Visual Proofs ---');

  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9891;
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-p1-' + Date.now();

  const proc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    '--user-data-dir=' + tmpDir,
    'about:blank',
  ]);

  await new Promise((r) => setTimeout(r, 2000));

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

  // Inject session cookie
  const token = await encode({
    token: {
      id: testUser.id,
      email: testUser.email,
      name: 'Alex Mercer (Lead)',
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

  // 2.1 Settings Page Desktop (1440px)
  console.log('Navigating to /settings (Desktop 1440px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  await send('Page.navigate', { url: `${BASE_FRONTEND}/settings` });
  await new Promise((r) => setTimeout(r, 6000));

  const settingsState = await send('Runtime.evaluate', {
    expression: `({
      heading: document.querySelector('h1')?.innerText,
      hasTabs: document.querySelectorAll('button').length > 5,
      hasSaveButton: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Save')),
    })`,
    returnByValue: true,
  });

  assert(settingsState?.value?.heading?.includes('Settings'), 'Settings page renders H1 "Settings"');
  assert(settingsState?.value?.hasTabs === true, 'Settings sub-navigation tabs rendered');

  const shot1 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase1_settings_desktop_1440.png'), Buffer.from(shot1.data, 'base64'));
  console.log('  Saved artifact: phase1_settings_desktop_1440.png');

  // 2.2 Settings Page Mobile (390px)
  console.log('Navigating to /settings (Mobile 390px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    mobile: true,
  });
  await new Promise((r) => setTimeout(r, 1000));

  const shot2 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase1_settings_mobile_390.png'), Buffer.from(shot2.data, 'base64'));
  console.log('  Saved artifact: phase1_settings_mobile_390.png');

  // 2.3 User Profile Desktop (1440px)
  console.log('Navigating to /profile (Desktop 1440px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  await send('Page.navigate', { url: `${BASE_FRONTEND}/profile` });
  await new Promise((r) => setTimeout(r, 6000));

  const profileState = await send('Runtime.evaluate', {
    expression: `({
      hasDisplayName: document.body.innerText.includes('Alex Mercer'),
      hasTabs: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Overview')),
      hasSolvedTab: Array.from(document.querySelectorAll('button')).some(b => b.innerText.includes('Solved')),
    })`,
    returnByValue: true,
  });

  assert(profileState?.value?.hasDisplayName === true, 'Profile page renders updated display name "Alex Mercer"');
  assert(profileState?.value?.hasTabs === true, 'Profile page renders Overview tab');
  assert(profileState?.value?.hasSolvedTab === true, 'Profile page renders Solved problems tab');

  const shot3 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase1_profile_desktop_1440.png'), Buffer.from(shot3.data, 'base64'));
  console.log('  Saved artifact: phase1_profile_desktop_1440.png');

  // 2.4 User Profile Mobile (390px)
  console.log('Navigating to /profile (Mobile 390px)...');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 3,
    mobile: true,
  });
  await new Promise((r) => setTimeout(r, 1000));

  const shot4 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ARTIFACTS_DIR, 'phase1_profile_mobile_390.png'), Buffer.from(shot4.data, 'base64'));
  console.log('  Saved artifact: phase1_profile_mobile_390.png');

  proc.kill();

  console.log('\n=======================================================');
  console.log(`📊 Phase 1 Results: ${passed} Passed, ${failed} Failed`);
  console.log('=======================================================\n');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

run().catch((err) => {
  console.error('Fatal test runner error:', err);
  process.exit(1);
});
