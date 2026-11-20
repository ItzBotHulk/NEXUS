const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('=== STEP 1: CODEBASE FACTS GATHERING ===\n');

// 1. Git stats
const commitCount = execSync('git rev-list --count HEAD').toString().trim();
const firstCommit = execSync('git log --reverse --format=%cd --date=short -1').toString().trim();
const lastCommit = execSync('git log -1 --format=%cd --date=short').toString().trim();
const gitLogShort = execSync('git log -n 10 --oneline').toString().trim();
// Most changed files in Git
let mostChanged = [];
try {
  const names = execSync('git log --pretty=format: --name-only').toString().split('\n').filter(Boolean);
  const counts = {};
  for (const n of names) counts[n] = (counts[n] || 0) + 1;
  mostChanged = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([file, count]) => ({ file, count }));
} catch (e) {
  // ignore
}

// Count weeks between first and last commit
const d1 = new Date(firstCommit);
const d2 = new Date(lastCommit);
const diffDays = Math.max(1, Math.round((d2 - d1) / (1000 * 60 * 60 * 24)));
const weeks = Math.max(1, diffDays / 7);
const commitsPerWeek = (parseInt(commitCount, 10) / weeks).toFixed(1);

console.log(`Git Commits: ${commitCount}`);
console.log(`First Commit: ${firstCommit}, Last Commit: ${lastCommit} (~${weeks.toFixed(1)} weeks, ~${commitsPerWeek} commits/week)`);

// 2. TODO / FIXME / HACK
let todoCount = 0;
let todoList = [];
try {
  const todosRaw = execSync('git grep -inE "(TODO|FIXME|HACK)"', { shell: 'cmd.exe' }).toString();
  todoList = todosRaw.split('\n').filter(Boolean);
  todoCount = todoList.length;
} catch (e) {
  if (e.stdout) {
    todoList = e.stdout.toString().split('\n').filter(Boolean);
    todoCount = todoList.length;
  }
}
console.log(`Open TODO / FIXME / HACK count: ${todoCount}`);

// 3. Size metrics per area
function countDir(dir, exts = ['.ts', '.tsx', '.js', '.jsx', '.css', '.prisma', '.md', '.json']) {
  let files = 0;
  let lines = 0;
  if (!fs.existsSync(dir)) return { files: 0, lines: 0 };
  function walk(current) {
    for (const item of fs.readdirSync(current)) {
      if (item === 'node_modules' || item === '.next' || item === 'dist' || item === '.git') continue;
      const full = path.join(current, item);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (exts.includes(path.extname(full))) {
        files++;
        const content = fs.readFileSync(full, 'utf8');
        lines += content.split('\n').length;
      }
    }
  }
  walk(dir);
  return { files, lines };
}

const metrics = {
  'frontend-app-routes': countDir('frontend/src/app', ['.ts', '.tsx']),
  'frontend-components': countDir('frontend/src/components', ['.ts', '.tsx']),
  'frontend-lib-config': countDir('frontend/src/lib', ['.ts', '.js']),
  'backend-routes': countDir('backend/src/routes', ['.ts', '.js']),
  'backend-realtime-sockets': countDir('backend/src/realtime', ['.ts', '.js']),
  'backend-src-total': countDir('backend/src', ['.ts', '.js']),
  'prisma-schema-seeds': countDir('backend/prisma', ['.prisma', '.ts']),
  'scripts-and-tests': countDir('scripts', ['.js', '.ts']),
  'docs': countDir('docs', ['.md']),
};

console.log('\nSize Metrics (files & lines):');
console.table(metrics);

// 4. Package inventory
const rootPkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const fePkg = JSON.parse(fs.readFileSync('frontend/package.json', 'utf8'));
const bePkg = JSON.parse(fs.readFileSync('backend/package.json', 'utf8'));

console.log('\nFrameworks & Core Dependencies:');
console.log('Frontend:', {
  next: fePkg.dependencies.next,
  react: fePkg.dependencies.react,
  tailwind: fePkg.devDependencies?.tailwindcss || fePkg.dependencies?.tailwindcss,
  nextAuth: fePkg.dependencies['next-auth'],
  monaco: fePkg.dependencies['@monaco-editor/react'],
  socketClient: fePkg.dependencies['socket.io-client'],
  framerMotion: fePkg.dependencies['framer-motion'],
});
console.log('Backend:', {
  express: bePkg.dependencies.express,
  prisma: bePkg.dependencies['@prisma/client'],
  socketIo: bePkg.dependencies['socket.io'],
  livekit: bePkg.dependencies['livekit-server-sdk'],
  stripe: bePkg.dependencies.stripe,
  jsonwebtoken: bePkg.dependencies.jsonwebtoken,
  sharp: rootPkg.dependencies?.sharp || '0.34.5 (in root node_modules)',
});

// 5. Prisma Models
const schema = fs.readFileSync('backend/prisma/schema.prisma', 'utf8');
const modelMatches = schema.match(/model\s+(\w+)\s+\{/g) || [];
const models = modelMatches.map(m => m.replace(/model\s+|\s+\{/g, '').trim());
console.log(`\nPrisma Models (${models.length}):`, models.join(', '));

fs.writeFileSync('docs/progress/step1-raw-metrics.json', JSON.stringify({
  commitCount,
  firstCommit,
  lastCommit,
  commitsPerWeek,
  todoCount,
  todos: todoList.slice(0, 20),
  metrics,
  models,
  dependencies: {
    frontend: fePkg.dependencies,
    backend: bePkg.dependencies,
  }
}, null, 2));

console.log('\nSaved docs/progress/step1-raw-metrics.json');
