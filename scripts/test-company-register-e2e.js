const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const artifactsDir = 'C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581';

async function runCompanyRegisterE2E() {
  const port = 9448;
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-creg-' + Date.now();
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

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });

  console.log('1. Navigating to /register...');
  await send('Page.navigate', { url: 'http://localhost:3000/register' });
  await new Promise((r) => setTimeout(r, 2500));

  const uniqueId = Math.floor(1000 + Math.random() * 9000);
  const testUsername = 'recruiter_' + uniqueId;
  const testEmail = 'recruiter_' + uniqueId + '@apexai.com';

  console.log('2. Switching to Company Recruiter role...');
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const companyBtn = btns.find(b => b.innerText.includes('Company Recruiter'));
        if (companyBtn) companyBtn.click();
      })()
    `
  });
  await new Promise((r) => setTimeout(r, 600));

  async function typeIntoSelector(selector, text) {
    await send('Runtime.evaluate', {
      expression: `document.querySelector('${selector}').focus()`
    });
    await new Promise((r) => setTimeout(r, 100));
    await send('Input.insertText', { text });
    await new Promise((r) => setTimeout(r, 150));
  }

  console.log('3. Typing Company Recruiter fields...');
  await typeIntoSelector('input[placeholder="Sarah Jenkins"]', 'Sarah Jenkins');
  await typeIntoSelector('input[placeholder="alex_coder"]', testUsername);
  await typeIntoSelector('input[placeholder="name@company.com"]', testEmail);
  await typeIntoSelector('input[placeholder="e.g. FinScale Technologies"]', 'Apex AI Labs ' + uniqueId);
  await typeIntoSelector('input[placeholder="At least 6 characters"]', 'Password123!');
  await typeIntoSelector('input[placeholder="Repeat password"]', 'Password123!');

  // Check agreement checkbox
  await send('Runtime.evaluate', {
    expression: `
      (() => {
        const cb = document.querySelector('input[type="checkbox"]');
        if (cb && !cb.checked) cb.click();
      })()
    `
  });
  await new Promise((r) => setTimeout(r, 500));

  console.log('4. Clicking submit...');
  await send('Runtime.evaluate', {
    expression: `document.querySelector('button[type="submit"]').click()`
  });

  console.log('5. Waiting for redirect...');
  await new Promise((r) => setTimeout(r, 4500));

  const finalUrl = await send('Runtime.evaluate', {
    expression: 'window.location.href',
    returnByValue: true
  });
  console.log('Final URL after company registration:', finalUrl.result?.value);

  const ss = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(artifactsDir, 'e2e_company_register_success.png'), Buffer.from(ss.data, 'base64'));
  console.log('[OK] Saved e2e_company_register_success.png');

  ws.close();
  proc.kill();
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  } catch (_) {}
}

runCompanyRegisterE2E().catch((err) => {
  console.error('[COMPANY REGISTER E2E ERROR]', err);
  process.exit(1);
});
