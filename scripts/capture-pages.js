const { spawn } = require('child_process');
const { encode } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');
const fs = require('fs');

async function capturePages() {
  const prisma = new PrismaClient();
  const demoUser = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  const port = 9885;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-cap-' + Date.now();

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
  await send('Network.enable');

  // 1. Capture /login
  console.log('Navigating to /login...');
  await send('Page.navigate', { url: 'http://localhost:3000/login' });
  await new Promise(r => setTimeout(r, 2000));
  let scr = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\login_test.png', Buffer.from(scr.data, 'base64'));

  // 2. Set Cookie and Capture /dashboard
  if (demoUser) {
    const sessionToken = await encode({
      token: {
        id: demoUser.id,
        email: demoUser.email,
        name: demoUser.username,
        role: demoUser.role,
        image: null,
      },
      secret: 'nexus_super_secret_jwt_key_32bytes_min_length_12345',
    });

    await send('Network.setCookie', {
      name: 'next-auth.session-token',
      value: sessionToken,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    });

    console.log('Navigating to /dashboard...');
    await send('Page.navigate', { url: 'http://localhost:3000/dashboard' });
    await new Promise(r => setTimeout(r, 2500));
    scr = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\dashboard_test.png', Buffer.from(scr.data, 'base64'));

    console.log('Navigating to /problems...');
    await send('Page.navigate', { url: 'http://localhost:3000/problems' });
    await new Promise(r => setTimeout(r, 2500));
    scr = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\problems_test.png', Buffer.from(scr.data, 'base64'));
  }

  proc.kill();
  ws.close();
}

capturePages().catch(console.error);
