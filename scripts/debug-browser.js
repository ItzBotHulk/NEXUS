const { spawn } = require('child_process');
const { encode } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');

async function debugBrowser() {
  const prisma = new PrismaClient();
  const demoUser = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  const port = 9876;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-debug-' + Date.now();

  const proc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=' + port,
    '--user-data-dir=' + tmpDir,
    'about:blank',
  ]);

  await new Promise(r => setTimeout(r, 1200));
  const res = await fetch(`http://127.0.0.1:${port}/json/list`);
  const targets = await res.json();
  const ws = new (require('ws'))(targets[0].webSocketDebuggerUrl);

  await new Promise(r => ws.on('open', r));

  let msgId = 1;
  const pending = new Map();
  ws.on('message', (raw) => {
    const msg = JSON.parse(raw.toString());
    if (msg.method === 'Runtime.consoleAPICalled') {
      console.log('BROWSER CONSOLE:', msg.params.type, msg.params.args.map(a => a.value || a.description).join(' '));
    }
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
  await send('Network.enable');

  const userJwt = await encode({
    token: {
      id: demoUser.id,
      email: demoUser.email,
      name: demoUser.username,
      role: demoUser.role,
      sub: demoUser.id,
    },
    secret: process.env.NEXTAUTH_SECRET || 'nexus_super_secret_jwt_key_32bytes_min_length_12345',
  });

  await send('Network.setCookie', {
    name: 'next-auth.session-token',
    value: userJwt,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    secure: false,
  });

  // Check /communities first: what elements have 'terminal' or 'cpu'?
  await send('Page.navigate', { url: 'http://localhost:3000/communities' });
  await new Promise(r => setTimeout(r, 3000));

  const textCheck = await send('Runtime.evaluate', {
    expression: `
      Array.from(document.querySelectorAll('*'))
        .filter(el => ['terminal', 'cpu', 'target'].includes(el.innerText?.trim()) && el.children.length === 0)
        .map(el => ({ tag: el.tagName, class: el.className, text: el.innerText, parent: el.parentElement?.className }))
    `,
    returnByValue: true
  });
  console.log('Elements matching icon text on /communities:', JSON.stringify(textCheck.result?.value, null, 2));

  // Now check workspace
  const comm = await prisma.community.findFirst();
  const channel = await prisma.channel.findFirst({ where: { communityId: comm.id } });
  const wsUrl = `http://localhost:3000/communities/${comm.slug}/${channel.id}`;
  console.log('Navigating to workspace:', wsUrl);
  await send('Page.navigate', { url: wsUrl });
  await new Promise(r => setTimeout(r, 4000));

  const wsBody = await send('Runtime.evaluate', {
    expression: `document.body.innerText`,
    returnByValue: true
  });
  console.log('Workspace document.body.innerText:\n', wsBody.result?.value);

  const wsHtml = await send('Runtime.evaluate', {
    expression: `document.body.innerHTML.slice(0, 1000)`,
    returnByValue: true
  });
  console.log('Workspace document.body.innerHTML preview:\n', wsHtml.result?.value);

  proc.kill();
  await prisma.$disconnect();
}

debugBrowser().catch(console.error);
