const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

async function capture() {
  const htmlContent = fs.readFileSync(path.resolve('scripts/logo-preview/preview.html'), 'utf8');

  // Start tiny HTTP server
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(htmlContent);
  });
  await new Promise(r => server.listen(8765, r));

  const port = 9886;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-logo-' + Date.now();
  const outPath = 'C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\codequest_logo_preview.png';

  const proc = spawn(chromePath, [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${port}`,
    '--user-data-dir=' + tmpDir,
    'about:blank',
  ]);

  await new Promise(r => setTimeout(r, 1500));

  try {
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
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1200,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });

    await send('Page.navigate', { url: 'http://localhost:8765' });
    await new Promise(r => setTimeout(r, 1200));

    const scr = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(scr.data, 'base64'));
    console.log('Successfully saved logo preview screenshot to:', outPath);
    ws.close();
  } finally {
    proc.kill();
    server.close();
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (e) {}
  }
}

capture().catch(console.error);
