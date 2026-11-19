const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer(url, timeoutMs = 60000) {
  const start = Date.now();
  console.log(`[WAIT] Waiting up to ${timeoutMs/1000}s for ${url} to respond...`);
  while (Date.now() - start < timeoutMs) {
    try {
      await new Promise((resolve, reject) => {
        const req = http.get(url, (res) => {
          if (res.statusCode >= 200 && res.statusCode < 500) resolve(true);
          else reject(new Error('Status ' + res.statusCode));
        });
        req.on('error', reject);
        req.setTimeout(2500, () => {
          req.destroy();
          reject(new Error('timeout'));
        });
      });
      return true;
    } catch {
      await wait(1500);
    }
  }
  throw new Error('Server did not start within ' + timeoutMs + 'ms');
}

function runCapture(url, name, width, height) {
  return new Promise((resolve, reject) => {
    const p = spawn('node', [
      path.join(__dirname, 'capture.js'),
      url,
      name,
      String(width),
      String(height)
    ], { stdio: 'inherit' });
    p.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error('Capture failed with code ' + code));
    });
  });
}

async function main() {
  const port = 3005;
  const host = '127.0.0.1';
  const baseUrl = `http://${host}:${port}`;

  console.log(`[START] Starting Next.js dev server on ${baseUrl}...`);
  const isWin = process.platform === 'win32';
  const npxCmd = isWin ? 'npx.cmd' : 'npx';
  
  const nextDev = spawn(npxCmd, ['next', 'dev', '-H', host, '-p', String(port)], {
    cwd: path.join(__dirname, '..', 'frontend'),
    shell: true,
    stdio: 'inherit'
  });

  try {
    await waitForServer(baseUrl);
    console.log('[OK] Next.js dev server is responsive.');

    const targets = [
      { url: `${baseUrl}/u/alex`, name: 'public_profile_desktop_1440.png', w: 1440, h: 900 },
      { url: `${baseUrl}/u/alex`, name: 'public_profile_mobile_390.png', w: 390, h: 844 },
      { url: `${baseUrl}/onboarding`, name: 'onboarding_desktop_1440.png', w: 1440, h: 900 },
      { url: `${baseUrl}/onboarding`, name: 'onboarding_mobile_390.png', w: 390, h: 844 },
      { url: `${baseUrl}/problems`, name: 'study_plans_desktop_1440.png', w: 1440, h: 900 },
      { url: `${baseUrl}/problems/two-sum`, name: 'studio_tabs_desktop_1440.png', w: 1440, h: 900 },
    ];

    for (const t of targets) {
      console.log(`[CAPTURING] ${t.url} (${t.w}x${t.h}) -> ${t.name}`);
      try {
        await runCapture(t.url, t.name, t.w, t.h);
      } catch (err) {
        console.error(`[WARN] Failed to capture ${t.name}:`, err.message);
      }
    }
  } finally {
    console.log('[CLEANUP] Stopping Next.js server...');
    if (isWin) {
      spawn('taskkill', ['/pid', String(nextDev.pid), '/f', '/t'], { stdio: 'ignore' });
    } else {
      nextDev.kill();
    }
  }
}

main().catch((e) => {
  console.error('[ERROR]', e);
  process.exit(1);
});
