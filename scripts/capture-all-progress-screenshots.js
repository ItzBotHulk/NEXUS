const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { encode } = require('next-auth/jwt');

const NEXTAUTH_SECRET = 'nexus_super_secret_jwt_key_32bytes_min_length_12345';
const SCREENSHOTS_DIR = path.resolve('docs/progress/screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR)) fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

async function run() {
  const port = 9895;
  const tmpDir = 'C:\\Users\\praja\\AppData\\Local\\Temp\\chrome-audit-' + Date.now();
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    '--no-sandbox',
    '--disable-gpu',
    '--remote-debugging-port=' + port,
    '--user-data-dir=' + tmpDir,
    'about:blank',
  ]);

  await new Promise((r) => setTimeout(r, 2000));
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const ws = new (require('ws'))(list[0].webSocketDebuggerUrl);

  let id = 1;
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const cur = id++;
      const l = (m) => {
        const d = JSON.parse(m);
        if (d.id === cur) {
          ws.removeListener('message', l);
          resolve(d.result);
        }
      };
      ws.on('message', l);
      ws.send(JSON.stringify({ id: cur, method, params }));
    });

  await new Promise((r) => ws.on('open', r));
  await send('Page.enable');
  await send('Network.enable');

  const studentToken = await encode({
    token: {
      id: 'cmsjb01y90005s07svg2uw25a',
      email: 'alex@nexus.dev',
      name: 'Alex Mercer (Lead)',
      role: 'USER',
      sub: 'cmsjb01y90005s07svg2uw25a',
    },
    secret: NEXTAUTH_SECRET,
  });

  const recruiterToken = await encode({
    token: {
      id: 'cmuxqhown000ls0pgykxhb87v',
      email: 'recruiter@finscale.io',
      name: 'sarah_recruiter',
      role: 'COMPANY',
      sub: 'cmuxqhown000ls0pgykxhb87v',
    },
    secret: NEXTAUTH_SECRET,
  });

  async function capture(url, token, filenameBase) {
    console.log(`Capturing: ${url} -> ${filenameBase}`);
    // Clear cookies
    await send('Network.clearBrowserCookies');

    if (token) {
      await send('Network.setCookie', {
        url: 'http://localhost:3000',
        name: 'next-auth.session-token',
        value: token,
      });
    }

    // 1440px desktop
    await send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });
    await send('Page.navigate', { url: `http://localhost:3000${url}` });
    await new Promise((r) => setTimeout(r, 3000));
    const shotDesk = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, `${filenameBase}_1440.png`), Buffer.from(shotDesk.data, 'base64'));

    // 390px mobile
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 3,
      mobile: true,
    });
    await new Promise((r) => setTimeout(r, 1500));
    const shotMob = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SCREENSHOTS_DIR, `${filenameBase}_390.png`), Buffer.from(shotMob.data, 'base64'));
  }

  // 1. Landing & Auth (unauthenticated)
  await capture('/', null, '01_landing_desktop');
  await capture('/login', null, '02_login_desktop');
  await capture('/register', null, '02_register_desktop');

  // 2. Student Views
  await capture('/dashboard', studentToken, '03_dashboard');
  await capture('/problems', studentToken, '04_problems_bank');
  await capture('/problems/two-sum', studentToken, '05_problem_studio');
  await capture('/study-plans', studentToken, '06_study_plans_browse');
  await capture('/study-plans/core-dsa-foundations', studentToken, '07_study_plans_overview');
  await capture('/study-plans/core-dsa-foundations/learn/cmwm502ur000fs0ascw5yfg6q', studentToken, '08_study_plans_learn');
  await capture('/battle', studentToken, '09_battle_arena');
  await capture('/contests', studentToken, '10_contests_hub');
  await capture('/leaderboard', studentToken, '11_leaderboard');
  await capture('/communities', studentToken, '12_communities');
  await capture('/profile', studentToken, '13_profile');
  await capture('/u/alex_coder', studentToken, '13_public_profile');
  await capture('/settings', studentToken, '14_settings');

  // 3. Recruiter Views
  await capture('/company/dashboard', recruiterToken, '15_company_dashboard');

  console.log('\nAll screenshots captured and saved to docs/progress/screenshots/');
  chrome.kill();
  process.exit(0);
}

run().catch((e) => {
  console.error('Fatal capture error:', e);
  process.exit(1);
});
