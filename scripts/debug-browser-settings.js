const { spawn } = require('child_process');
const { encode } = require('next-auth/jwt');
const NEXTAUTH_SECRET = 'nexus_super_secret_jwt_key_32bytes_min_length_12345';

async function test() {
  const port = 9892;
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-debug-' + Date.now();
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=' + port,
    '--user-data-dir=' + tmpDir,
    'about:blank',
  ]);
  await new Promise((r) => setTimeout(r, 1500));
  const list = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const ws = new (require('ws'))(list[0].webSocketDebuggerUrl);
  let id = 1;
  const send = (method, params = {}) =>
    new Promise((res) => {
      const cur = id++;
      const l = (m) => {
        const d = JSON.parse(m);
        if (d.id === cur) {
          ws.removeListener('message', l);
          res(d.result);
        }
      };
      ws.on('message', l);
      ws.send(JSON.stringify({ id: cur, method, params }));
    });
  await new Promise((r) => ws.on('open', r));
  await send('Page.enable');
  await send('Network.enable');

  const token = await encode({
    token: {
      id: 'cmsjb01y90005s07svg2uw25a',
      email: 'alex@nexus.dev',
      name: 'Alex Mercer (Lead)',
      role: 'USER',
      sub: 'cmsjb01y90005s07svg2uw25a',
    },
    secret: NEXTAUTH_SECRET,
  });
  await send('Network.setCookie', {
    url: 'http://localhost:3000',
    name: 'next-auth.session-token',
    value: token,
  });

  await send('Page.navigate', { url: 'http://localhost:3000/settings' });
  await new Promise((r) => setTimeout(r, 3500));

  const pageHtml = await send('Runtime.evaluate', {
    expression: 'document.body.innerHTML',
    returnByValue: true,
  });

  const apiRes = await send('Runtime.evaluate', {
    expression:
      'fetch("/api/user/profile").then(r => r.json()).then(d => JSON.stringify(d)).catch(e => e.message)',
    awaitPromise: true,
    returnByValue: true,
  });

  console.log('pageHtml object:', pageHtml);
  console.log('apiRes object:', apiRes);
  if (pageHtml && pageHtml.result) {
    console.log('pageHtml.result.value:', pageHtml.result.value?.slice(0, 300));
  }

  chrome.kill();
}
test().catch(console.error);
