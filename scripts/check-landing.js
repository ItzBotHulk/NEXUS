const { spawn } = require('child_process');
const fs = require('fs');

async function testLanding() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9883;
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-landing-' + Date.now();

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
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false,
  });

  console.log('Navigating to http://localhost:3000/ ...');
  await send('Page.navigate', { url: 'http://localhost:3000/' });
  await new Promise(r => setTimeout(r, 3000));

  // 1. Capture Desktop 1440px full page
  const scrDesktop = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\public_landing_test.png', Buffer.from(scrDesktop.data, 'base64'));
  console.log('Saved public_landing_test.png');

  // 2. Capture Desktop Navbar specific clip
  const clipRes = await send('Runtime.evaluate', {
    expression: `(() => {
      const el = document.querySelector('header');
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return { x: rect.x, y: rect.y, width: rect.width, height: rect.height + 20 };
    })()`,
    returnByValue: true
  });

  if (clipRes.result?.value) {
    const clip = clipRes.result.value;
    const scrNav = await send('Page.captureScreenshot', {
      format: 'png',
      clip: { x: clip.x, y: clip.y, width: clip.width, height: clip.height, scale: 2 }
    });
    fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\navbar_desktop_upgraded.png', Buffer.from(scrNav.data, 'base64'));
    console.log('Saved navbar_desktop_upgraded.png');
  }

  // 3. Switch to Mobile 390px and open menu
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await new Promise(r => setTimeout(r, 1000));

  // Click hamburger button to open mobile menu
  await send('Runtime.evaluate', {
    expression: `(() => {
      const btn = document.querySelector('header button[aria-label="Toggle navigation menu"]');
      if (btn) btn.click();
    })()`
  });
  await new Promise(r => setTimeout(r, 600));

  const scrMobile = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\navbar_mobile_upgraded.png', Buffer.from(scrMobile.data, 'base64'));
  console.log('Saved navbar_mobile_upgraded.png');

  proc.kill();
  ws.close();
}

testLanding().catch(console.error);
