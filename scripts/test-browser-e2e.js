const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const artifactsDir = 'C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581';

async function runE2E() {
  const port = 9444;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-e2e-' + Date.now();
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
    proc.kill();
    throw new Error('Could not connect to Chrome debugging port ' + port);
  }

  const pageTarget = targets.find((t) => t.type === 'page');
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

  // Log browser console
  ws.addEventListener('message', (e) => {
    const data = JSON.parse(e.data);
    if (data.method === 'Runtime.consoleAPICalled') {
      const text = data.params.args.map((a) => a.value || JSON.stringify(a)).join(' ');
      console.log('  [BROWSER CONSOLE]', text);
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  console.log('1. Navigating to /login...');
  await send('Page.navigate', { url: 'http://localhost:3000/login' });
  await new Promise((r) => setTimeout(r, 2500));

  console.log('2. Clicking Alex Demo Login Button...');
  const clickDemoResult = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const alexBtn = btns.find(b => b.innerText.includes('Alex Rivera') || b.innerText.includes('alex@nexus.dev'));
        if (alexBtn) {
          alexBtn.click();
          return { success: true, text: alexBtn.innerText };
        }
        return { success: false };
      })()
    `,
    returnByValue: true
  });
  console.log('Demo click result:', clickDemoResult.result?.value);
  await new Promise((r) => setTimeout(r, 1000));

  console.log('3. Submitting Login Form...');
  const submitResult = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const submitBtn = document.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.click();
          return { success: true, text: submitBtn.innerText };
        }
        return { success: false };
      })()
    `,
    returnByValue: true
  });
  console.log('Submit click result:', submitResult.result?.value);

  // Wait for login processing and redirect
  await new Promise((r) => setTimeout(r, 4000));

  const currentUrlResult = await send('Runtime.evaluate', {
    expression: 'window.location.href',
    returnByValue: true
  });
  console.log('Current URL after login:', currentUrlResult.result?.value);

  // Capture Dashboard screenshot
  const ss1 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactsDir, 'e2e_dashboard_1440.png'), Buffer.from(ss1.data, 'base64'));
  console.log('[OK] Captured e2e_dashboard_1440.png');

  // Navigate to communities
  console.log('4. Navigating to /communities...');
  await send('Page.navigate', { url: 'http://localhost:3000/communities' });
  await new Promise((r) => setTimeout(r, 3500));

  const ss2 = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactsDir, 'e2e_communities_1440.png'), Buffer.from(ss2.data, 'base64'));
  console.log('[OK] Captured e2e_communities_1440.png');

  // Check socket status & text channels in DOM
  const commState = await send('Runtime.evaluate', {
    expression: `
      (() => {
        const channelNodes = Array.from(document.querySelectorAll('button')).map(b => b.innerText);
        const headers = Array.from(document.querySelectorAll('h1, h2, h3, span')).map(s => s.innerText);
        const isConnected = headers.some(t => t.includes('CONNECTED') || t.includes('ONLINE'));
        return {
          channelCount: channelNodes.length,
          hasGeneral: channelNodes.some(c => c.includes('general')),
          hasVoice: channelNodes.some(c => c.includes('Arena Lounge') || c.includes('Voice') || c.includes('Lounge')),
          hasConnectedStatus: isConnected,
          currentUrl: window.location.href
        };
      })()
    `,
    returnByValue: true
  });
  console.log('Communities DOM state:', commState.result?.value);

  ws.close();
  proc.kill();
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (_) {}
  console.log('E2E Test Run Completed Successfully.');
}

runE2E().catch((err) => {
  console.error('[E2E ERROR]', err);
  process.exit(1);
});
