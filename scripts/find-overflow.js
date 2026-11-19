const { PrismaClient } = require('@prisma/client');
const { encode } = require('next-auth/jwt');
const { spawn } = require('child_process');

const prisma = new PrismaClient();

async function run() {
  const demoUser = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  const token = await encode({
    token: { id: demoUser.id, email: demoUser.email, name: demoUser.username, role: demoUser.role, sub: demoUser.id },
    secret: 'nexus_super_secret_jwt_key_32bytes_min_length_12345',
  });

  const proc = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--remote-debugging-port=9892',
    '--user-data-dir=C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-debug-overflow',
    'about:blank',
  ]);

  let targets = null;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 300));
    try {
      const res = await fetch(`http://127.0.0.1:9892/json/list`);
      if (res.ok) {
        targets = await res.json();
        if (targets && targets.length > 0) break;
      }
    } catch (e) {}
  }
  if (!targets || targets.length === 0) throw new Error('Chrome targets not ready');
  const ws = new (require('ws'))(targets[0].webSocketDebuggerUrl);
  await new Promise((r) => ws.on('open', r));

  let msgId = 1;
  function send(method, params = {}) {
    return new Promise((r) => {
      const curId = msgId++;
      const handler = (data) => {
        const msg = JSON.parse(data.toString());
        if (msg.id === curId) {
          ws.off('message', handler);
          r(msg.result);
        }
      };
      ws.on('message', handler);
      ws.send(JSON.stringify({ id: curId, method, params }));
    });
  }

  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await send('Network.setCookie', {
    name: 'next-auth.session-token',
    value: token,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
  });
  await send('Page.navigate', { url: 'http://localhost:3000/dashboard' });
  await new Promise((r) => setTimeout(r, 3000));

  const check = await send('Runtime.evaluate', {
    expression: `(() => {
      const docW = document.documentElement.scrollWidth;
      const bodyW = document.body.scrollWidth;
      const winW = window.innerWidth;
      const elements = Array.from(document.querySelectorAll('*'));
      const overflowing = [];
      for (const el of elements) {
        const r = el.getBoundingClientRect();
        if (r.right > 390.5 || el.scrollWidth > 390.5) {
          overflowing.push({
            tag: el.tagName,
            cls: (el.className || '').toString().slice(0, 80),
            id: el.id,
            right: Math.round(r.right),
            scrollW: el.scrollWidth,
            text: (el.innerText || '').slice(0, 30).replace(/\\n/g, ' ')
          });
        }
      }
      return { docW, bodyW, winW, count: overflowing.length, items: overflowing.slice(0, 15) };
    })()`,
    returnByValue: true,
  });

  console.log('Result:', JSON.stringify(check.result.value, null, 2));

  proc.kill();
  await prisma.$disconnect();
}

run().catch(console.error);
