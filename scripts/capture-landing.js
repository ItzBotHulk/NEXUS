const { spawn } = require('child_process');
const fs = require('fs');

async function shot() {
  const port = 9890;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-landing-' + Date.now();
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    '--user-data-dir=' + tmpDir,
    'about:blank'
  ]);

  await new Promise(r => setTimeout(r, 2000));
  const listRes = await fetch(`http://127.0.0.1:${port}/json/list`);
  const list = await listRes.json();
  const ws = new (require('ws'))(list[0].webSocketDebuggerUrl);

  let msgId = 1;
  const send = (method, params = {}) => new Promise(resolve => {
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

  await new Promise(r => ws.on('open', r));
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false
  });
  await send('Page.navigate', { url: 'http://localhost:3000' });
  await new Promise(r => setTimeout(r, 4000));
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\current_landing_check.png', Buffer.from(shot.data, 'base64'));
  console.log('Saved current_landing_check.png');
  chrome.kill();
  process.exit(0);
}
shot().catch(e => { console.error(e); process.exit(1); });
