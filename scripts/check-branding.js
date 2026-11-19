const fs = require('fs');
const path = require('path');

const SCAN_DIRS = [
  path.join(__dirname, '..', 'frontend', 'src'),
  path.join(__dirname, '..', 'src'),
];

const ALLOWLIST_SUBSTRINGS = [
  'nexus_super_secret',
  'nexus-dev.livekit.cloud',
  'nexus_sound_muted',
  'nexus_rules',
  'bg-nexus-',
  'text-nexus-',
  'border-nexus-',
  'from-nexus-',
  'via-nexus-',
  'to-nexus-',
  'shadow-nexus-',
  'nexus-wblh.onrender.com',
  'nexus-backend.onrender.com',
  'alex@nexus.dev',
  'sarah@nexus.dev',
  'marcus@nexus.dev',
  'david@nexus.dev',
  'privacy@nexus.dev',
  'unsolved_user@nexus.dev',
  'useNexusNotifications',
  'useNexusSocket',
  'NEXUS Multi-Language Code Execution Runner',
  'NEXUS Business Rules',
  'NEXUS_ELITE',
  'NEXUS Application Error',
  'file:D:/NEXUS/NEXUS',
  'D:\\NEXUS\\NEXUS',
];

const EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js', '.html', '.md'];

let violationCount = 0;

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.next' || entry.name === '.git') continue;
      scanDir(fullPath);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (!EXTENSIONS.includes(ext)) continue;

      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');

      lines.forEach((line, idx) => {
        if (!line.includes('NEXUS')) return;

        // Check if any allowlisted substring covers this line
        let isAllowed = false;
        for (const allowed of ALLOWLIST_SUBSTRINGS) {
          if (line.includes(allowed)) {
            isAllowed = true;
            break;
          }
        }

        if (!isAllowed) {
          console.error(`❌ User-facing branding violation at ${path.relative(process.cwd(), fullPath)}:${idx + 1}`);
          console.error(`   "${line.trim()}"`);
          violationCount++;
        }
      });
    }
  }
}

console.log('🔍 Running CodeQuest Branding & Nomenclature Audit...');
for (const dir of SCAN_DIRS) {
  scanDir(dir);
}

if (violationCount > 0) {
  console.error(`\n❌ Failed: ${violationCount} user-facing branding violations found. Replace with "CodeQuest".\n`);
  process.exit(1);
} else {
  console.log('✅ Branding check passed: Zero user-facing "NEXUS" occurrences found in frontend code.\n');
  process.exit(0);
}
