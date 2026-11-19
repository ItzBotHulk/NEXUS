const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000';
const ARTIFACT_DIR = 'C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581';
const NEXTAUTH_SECRET = process.env.NEXTAUTH_SECRET || 'nexus_super_secret_jwt_key_32bytes_min_length_12345';

async function main() {
  const demoUser = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  const port = 9700 + Math.floor(Math.random() * 200);
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-comm-before-' + Date.now();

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
    await send('Network.enable');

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

    // 1440px desktop
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false
    });

    await send('Page.navigate', { url: `${BASE_URL}/communities` });
    await new Promise(r => setTimeout(r, 3000));

    const res = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'communities_before_desktop_1440.png'), Buffer.from(res.data, 'base64'));
    console.log('Saved communities_before_desktop_1440.png');

    // 390px mobile
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 1000));

    const resMobile = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(ARTIFACT_DIR, 'communities_before_mobile_390.png'), Buffer.from(resMobile.data, 'base64'));
    console.log('Saved communities_before_mobile_390.png');

    ws.close();
  } finally {
    proc.kill('SIGTERM');
    await prisma.$disconnect();
  }
}

main().catch(console.error);
