const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const testScripts = [
  { name: 'Branding CI Check', cmd: 'node', args: ['scripts/check-branding.js'] },
  { name: 'Login-First & Security Gate', cmd: 'node', args: ['scripts/test-login-first.js'] },
  { name: 'Auth & Session Integration', cmd: 'node', args: ['scripts/test-auth-integration.js'] },
  { name: 'Foundation V2 Navigation & Shell', cmd: 'node', args: ['scripts/test-phase1-foundation-v2.js'] },
  { name: 'Practice Core & Execution Runner', cmd: 'node', args: ['scripts/test-phase2-practice-core.js'] },
  { name: 'Study Plans Phase 2 Admin Studio', cmd: 'node', args: ['scripts/test-phase2-study-plans-admin.js'] },
  { name: 'Study Plans Phase 3 Student & Learn', cmd: 'node', args: ['scripts/test-phase3-study-plans-student.js'] },
  { name: 'Chat & Voice Integration', cmd: 'node', args: ['scripts/test-chat-voice-integration.js'] },
  { name: 'Battles & Contests Integration', cmd: 'node', args: ['scripts/test-battles-contests-integration.js'] },
];

console.log('=== RUNNING CODEQUEST AUTOMATED VERIFICATION TEST SUITE ===\n');

const results = [];
let totalPassed = 0;
let totalFailed = 0;

for (const t of testScripts) {
  process.stdout.write(`Running [${t.name}]... `);
  const start = Date.now();
  const run = spawnSync(t.cmd, t.args, { encoding: 'utf8', timeout: 45000 });
  const duration = Date.now() - start;

  const stdout = run.stdout || '';
  const stderr = run.stderr || '';
  const isPass = run.status === 0;

  // Count PASS / FAIL lines
  const passMatches = (stdout.match(/✓\s*PASS|PASS:/g) || []).length;
  const failMatches = (stdout.match(/✗\s*FAIL|FAIL:/g) || []).length;

  totalPassed += passMatches;
  totalFailed += failMatches;

  if (isPass) {
    console.log(`PASSED (${duration}ms, +${passMatches} assertions)`);
  } else {
    console.log(`FAILED (code ${run.status}, ${duration}ms, -${failMatches} assertions)`);
    if (stderr) console.error(`   Error snippet: ${stderr.slice(0, 150)}`);
  }

  results.push({
    name: t.name,
    script: t.args.join(' '),
    passed: isPass,
    exitCode: run.status,
    durationMs: duration,
    assertionsPassed: passMatches,
    assertionsFailed: failMatches,
    stdoutPreview: stdout.slice(-400),
    stderrPreview: stderr.slice(-400),
  });
}

console.log('\n=======================================================');
console.log(`Total Assertions Passed: ${totalPassed}`);
console.log(`Total Assertions Failed: ${totalFailed}`);
console.log(`Test Scripts Passed: ${results.filter(r => r.passed).length} / ${results.length}`);
console.log('=======================================================\n');

fs.writeFileSync('docs/progress/test-suite-results.json', JSON.stringify({
  totalPassed,
  totalFailed,
  scriptCount: results.length,
  scriptsPassed: results.filter(r => r.passed).length,
  results,
}, null, 2));

console.log('Saved docs/progress/test-suite-results.json');
