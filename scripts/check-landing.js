const { spawn } = require('child_process');

async function testLanding() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const port = 9882;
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

  ws.on('message', (raw) => {
    const data = JSON.parse(raw);
    if (data.method === 'Runtime.consoleAPICalled') {
      const args = (data.params.args || []).map(a => a.value || a.description).join(' ');
      console.log('CONSOLE:', data.params.type, args);
    }
    if (data.method === 'Runtime.exceptionThrown') {
      console.error('EXCEPTION:', data.params.exceptionDetails.text, data.params.exceptionDetails.exception?.description);
    }
  });

  console.log('Navigating to http://localhost:3000/ without cookies...');
  await send('Page.navigate', { url: 'http://localhost:3000/' });
  await new Promise(r => setTimeout(r, 3500));

  const evalRes = await send('Runtime.evaluate', {
    expression: `({
      url: window.location.href,
      title: document.title,
      bodyLen: document.body.innerText.length,
      snippet: document.body.innerText.substring(0, 300),
      hasNavbar: !!document.querySelector('nav'),
      hasHero: !!document.querySelector('h1'),
      h1Text: document.querySelector('h1')?.innerText
    })`,
    returnByValue: true
  });
  console.log('Landing Page State:', evalRes.result?.value);

  // Capture screenshot to artifact directory
  const scr = await send('Page.captureScreenshot', { format: 'png' });
  const fs = require('fs');
  fs.writeFileSync('C:\\Users\\praja\\.gemini\\antigravity\\brain\\4662d71d-0e96-444d-8ef3-5d2b233b8581\\public_landing_test.png', Buffer.from(scr.data, 'base64'));
  console.log('Screenshot saved to public_landing_test.png');

  proc.kill();
  ws.close();
}

testLanding().catch(console.error);
