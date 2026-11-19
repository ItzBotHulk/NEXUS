const { PrismaClient } = require('@prisma/client');
const { encode } = require('next-auth/jwt');
const { spawn } = require('child_process');
const prisma = new PrismaClient();

async function inspect() {
  const user = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  const token = await encode({
    token: { id: user.id, email: user.email, name: user.username, role: user.role, sub: user.id },
    secret: 'nexus_super_secret_jwt_key_32bytes_min_length_12345'
  });
  const port = 9800 + Math.floor(Math.random() * 150);
  const proc = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=' + port,
    '--user-data-dir=C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-inspect-' + Date.now(),
    'about:blank',
  ]);
  let targets = null;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 300));
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      if (res.ok) {
        targets = await res.json();
        if (targets && targets.length > 0) break;
      }
    } catch {}
  }
  const ws = new (require('ws'))(targets[0].webSocketDebuggerUrl);
  await new Promise(r => ws.on('open', r));
  let id = 1;
  const send = (method, params = {}) => new Promise(r => {
    const cur = id++;
    const handler = (raw) => {
      const msg = JSON.parse(raw.toString());
      if (msg.id === cur) { ws.off('message', handler); r(msg.result); }
    };
    ws.on('message', handler);
    ws.send(JSON.stringify({ id: cur, method, params }));
  });
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await send('Network.setCookie', { name: 'next-auth.session-token', value: token, domain: 'localhost', path: '/', httpOnly: true });
  await send('Page.navigate', { url: 'http://localhost:3000/problems/two-sum' });
  await new Promise(r => setTimeout(r, 3500));

  const info = await send('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim());
      const selects = Array.from(document.querySelectorAll('select')).map(s => Array.from(s.options).map(o => o.text));
      const links = Array.from(document.querySelectorAll('a')).map(a => ({ text: a.innerText.trim(), href: a.getAttribute('href') }));
      const bodyText = document.body.innerText.slice(0, 500);
      return { buttons, selects, links: links.slice(0, 15), bodyText };
    })()`,
    returnByValue: true
  });
  console.log('Result:', JSON.stringify(info.result.value, null, 2));
  proc.kill();
  await prisma.$disconnect();
}
inspect().catch(console.error);
