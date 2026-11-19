const { spawn } = require('child_process');
const { encode } = require('next-auth/jwt');
const { PrismaClient } = require('@prisma/client');

async function testPages() {
  const prisma = new PrismaClient();
  const demoUser = await prisma.user.findFirst({ where: { email: 'alex@nexus.dev' } });
  const port = 9879;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-check-ui-' + Date.now();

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

  // Inject session cookie for authenticated pages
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
  }

  ws.on('message', (msg) => {
    const data = JSON.parse(msg);
    if (data.method === 'Runtime.consoleAPICalled') {
      const args = (data.params.args || []).map(a => a.value || a.description).join(' ');
      if (data.params.type === 'error') {
        console.error('BROWSER ERROR:', args);
      }
    }
    if (data.method === 'Runtime.exceptionThrown') {
      console.error('EXCEPTION:', data.params.exceptionDetails.text, data.params.exceptionDetails.exception?.description);
    }
  });

  const urls = [
    'http://localhost:3000/',
    'http://localhost:3000/problems',
    'http://localhost:3000/problems/two-sum',
    'http://localhost:3000/battle',
    'http://localhost:3000/leaderboard'
  ];

  for (const url of urls) {
    console.log(`\n========================================\nTesting ${url}`);
    await send('Page.navigate', { url });
    await new Promise(r => setTimeout(r, 3000));
    const evalRes = await send('Runtime.evaluate', {
      expression: '({ title: document.title, bodyLen: document.body.innerText.length, hasError: document.body.innerText.includes("SYSTEM FAULT") || document.body.innerText.includes("Application error"), snippet: document.body.innerText.substring(0, 200).replace(/\\n/g, " ") })',
      returnByValue: true
    });
    console.log('Result:', evalRes.result?.value);
  }

  proc.kill();
  ws.close();
}

testPages().catch(console.error);
