const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const suites = [
  { name: "Branding Audit", script: "scripts/check-branding.js" },
  { name: "Login-First & Security Gate", script: "scripts/test-login-first.js" },
  { name: "Auth & Session Integration", script: "scripts/test-auth-integration.js" },
  { name: "Foundation V2 Navigation & Shell", script: "scripts/test-phase1-foundation-v2.js" },
  { name: "Practice Core & Execution Runner", script: "scripts/test-phase2-practice-core.js" },
  { name: "Study Plans Admin Studio", script: "scripts/test-phase2-study-plans-admin.js" },
  { name: "Study Plans Student Learning", script: "scripts/test-phase3-study-plans-student.js" },
  { name: "Realtime Chat & Voice Signaling", script: "scripts/test-chat-voice-integration.js" },
  { name: "1v1 Battles & Contests Matchmaker", script: "scripts/test-battles-contests-integration.js" }
];

console.log('====================================================');
console.log('RUNNING FULL CODEQUEST TEST VERIFICATION MATRIX');
console.log('====================================================\n');

const results = [];
let totalPassed = 0;
let totalFailed = 0;

for (const suite of suites) {
  process.stdout.write(`Running: ${suite.name}... `);
  const start = Date.now();
  try {
    const stdout = execSync(`node ${suite.script}`, {
      encoding: 'utf8',
      timeout: 60000,
      env: { ...process.env, NODE_ENV: 'test' }
    });
    const dur = Date.now() - start;
    console.log(`PASSED (${dur}ms)`);
    totalPassed++;
    results.push({ name: suite.name, script: suite.script, status: 'PASSED', durationMs: dur, stdout: stdout.slice(-300) });
  } catch (err) {
    const dur = Date.now() - start;
    console.log(`FAILED (${dur}ms)`);
    totalFailed++;
    results.push({ name: suite.name, script: suite.script, status: 'FAILED', durationMs: dur, error: (err.stdout || err.message).slice(-500) });
  }
}

console.log('\n====================================================');
console.log(`OVERALL RESULTS: ${totalPassed}/${suites.length} SUITES PASSED`);
console.log('====================================================\n');

fs.writeFileSync(
  path.resolve('docs/progress/final-test-results.json'),
  JSON.stringify({ totalPassed, totalFailed, suiteCount: suites.length, results }, null, 2),
  'utf8'
);
