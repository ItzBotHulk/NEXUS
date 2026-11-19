const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const url = process.argv[2] || 'http://localhost:3000';
const outputName = process.argv[3] || 'screenshot.png';
const width = parseInt(process.argv[4] || '1440', 10);
const height = parseInt(process.argv[5] || '900', 10);
const artifactsDir = 'C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581';
const outputPath = path.isAbsolute(outputName) ? outputName : path.join(artifactsDir, outputName);

async function capture() {
  const port = 9333 + Math.floor(Math.random() * 500);
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-ss-' + Date.now();
  const proc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--disable-dev-shm-usage',
    '--remote-debugging-port=' + port,
    '--user-data-dir=' + tmpDir,
    `--window-size=${width},${height}`,
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank'
  ]);

  let targets = null;
  const startConnect = Date.now();
  while (Date.now() - startConnect < 15000) {
    try {
      targets = await new Promise((resolve, reject) => {
        http.get('http://127.0.0.1:' + port + '/json', (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            try {
              resolve(JSON.parse(data));
            } catch (e) {
              reject(e);
            }
          });
        }).on('error', reject);
      });
      if (targets && targets.find((t) => t.type === 'page')) break;
    } catch (_) {
      await new Promise((r) => setTimeout(r, 600));
    }
  }

  if (!targets) {
    throw new Error('Could not connect to Chrome debugging port ' + port);
  }

  const pageTarget = targets.find(t => t.type === 'page');
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let id = 1;
  function send(method, params = {}) {
    return new Promise((resolve) => {
      const msgId = id++;
      const handler = (e) => {
        const resp = JSON.parse(e.data);
        if (resp.id === msgId) {
          ws.removeEventListener('message', handler);
          resolve(resp.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  }

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 768
  });

  await send('Page.navigate', { url });
  await new Promise(r => setTimeout(r, 2500));

  const screenshot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(outputPath, Buffer.from(screenshot.data, 'base64'));
  console.log(`[OK] Captured (${width}x${height}) ${url} -> ${outputPath}`);

  ws.close();
  proc.kill();
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (_) {}
}

capture().catch(err => {
  console.error('[ERROR]', err);
  process.exit(1);
});
