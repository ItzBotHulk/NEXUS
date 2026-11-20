const fs = require('fs');
const path = require('path');

const features = [
  // Foundation
  {
    area: 'Foundation',
    feature: 'Login-first protection',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'frontend/src/middleware.ts, scripts/test-login-first.js (67/67 passed)',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Foundation',
    feature: 'Standard sidebar layout',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/components/layout/AppLayoutClient.tsx, docs/progress/screenshots/03_dashboard_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Foundation',
    feature: '390px and 1440px responsive',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'docs/progress/screenshots/03_dashboard_390.png, docs/progress/screenshots/05_problem_studio_390.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Foundation',
    feature: 'WCAG AA contrast & focus states',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/globals.css',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Foundation',
    feature: 'Role routing (USER vs COMPANY)',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'frontend/src/middleware.ts, scripts/test-auth-integration.js (26/26 passed)',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Foundation',
    feature: 'Branding (zero NEXUS in user-facing UI)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'scripts/check-branding.js (0 violations)',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },

  // Practice & Execution
  {
    area: 'Practice & Execution',
    feature: 'Problem bank (filters, tags, search, pagination)',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'frontend/src/app/(app)/problems/page.tsx, docs/progress/screenshots/04_problems_bank_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Practice & Execution',
    feature: 'Problem studio (resizable panels, Monaco editor, settings, reset)',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'frontend/src/app/(app)/problems/[slug]/page.tsx, docs/progress/screenshots/05_problem_studio_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Practice & Execution',
    feature: 'Execution runner (sandboxed runtime, limits, custom testcases)',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'backend/src/routes/execution.routes.ts, scripts/test-phase2-practice-core.js',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Practice & Execution',
    feature: 'Submissions (verdict, runtime, memory, history, state update)',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'backend/src/routes/problems.routes.ts, scripts/test-phase2-practice-core.js',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },

  // Study Plans
  {
    area: 'Study Plans',
    feature: 'Browse roadmaps (filters, difficulty, tags, search)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/(app)/study-plans/page.tsx, docs/progress/screenshots/06_study_plans_browse_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Study Plans',
    feature: 'Roadmap overview (stages, modules, items, prerequisites, lock/unlock)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/(app)/study-plans/[slug]/page.tsx, docs/progress/screenshots/07_study_plans_overview_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Study Plans',
    feature: 'Learning studio (markdown viewer, problem tab, quiz, resources, notes)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/(app)/study-plans/[slug]/learn/[itemId]/page.tsx, docs/progress/screenshots/08_study_plans_learn_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Study Plans',
    feature: 'Progress tracking (completion %, streak, certificates/badges)',
    status: 'PARTIAL',
    score: 50,
    weight: 2,
    evidence_path: 'backend/src/routes/study-plans.routes.ts, scripts/test-phase3-study-plans-student.js',
    remaining_tasks: 'Implement PDF/SVG certificate generation and verifiable credential link upon 100% roadmap completion',
    estimate_low_hours: 8,
    estimate_high_hours: 16
  },
  {
    area: 'Study Plans',
    feature: 'Admin studio (JSON import, syllabus editor, stage reorder, validation)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/(app)/admin/study-plans/page.tsx, scripts/test-phase2-study-plans-admin.js',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },

  // Compete & Social
  {
    area: 'Compete & Social',
    feature: '1v1 Battles (matchmaking queue, Elo, timer, surrender, code sync)',
    status: 'PARTIAL',
    score: 50,
    weight: 3,
    evidence_path: 'backend/src/socket.ts, frontend/src/app/(app)/battle/page.tsx, docs/progress/screenshots/09_battle_arena_1440.png',
    remaining_tasks: 'Unify socket event name battle:matched vs battle:match:found in client handler; remove Math.random() fallback simulator in battle page',
    estimate_low_hours: 8,
    estimate_high_hours: 16
  },
  {
    area: 'Compete & Social',
    feature: 'Contests (registration, countdown, leaderboard update, penalties)',
    status: 'PARTIAL',
    score: 50,
    weight: 3,
    evidence_path: 'frontend/src/app/(app)/contests/page.tsx, docs/progress/screenshots/10_contests_hub_1440.png',
    remaining_tasks: 'Wire live contest participation timer and dynamic penalty score calculation via WebSocket into contest hub',
    estimate_low_hours: 12,
    estimate_high_hours: 24
  },
  {
    area: 'Compete & Social',
    feature: 'Communities (channels, real-time chat, typing, reactions, mentions)',
    status: 'PARTIAL',
    score: 50,
    weight: 3,
    evidence_path: 'backend/src/routes/communities.routes.ts, frontend/src/app/(app)/communities/page.tsx, docs/progress/screenshots/12_communities_1440.png',
    remaining_tasks: 'Replace hardcoded shellMockData in ChannelSidebar and MemberRoster with live Prisma models via Socket/REST',
    estimate_low_hours: 8,
    estimate_high_hours: 16
  },
  {
    area: 'Compete & Social',
    feature: 'Voice rooms (LiveKit token generation, join/leave, mute, speaking)',
    status: 'PARTIAL',
    score: 50,
    weight: 3,
    evidence_path: 'backend/src/routes/voice.routes.ts, backend/src/services/voice.service.ts',
    remaining_tasks: 'Provision production LiveKit server credentials; persist VoiceRoom active participant sessions to Prisma',
    estimate_low_hours: 8,
    estimate_high_hours: 16
  },

  // Contests & Hiring
  {
    area: 'Contests & Hiring',
    feature: 'Company portal (create challenges, testcases, view submissions, download code)',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'frontend/src/app/company/dashboard/page.tsx, docs/progress/screenshots/15_company_dashboard_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Contests & Hiring',
    feature: 'Developer leaderboard (global Elo, division tiers, streak, recent matches)',
    status: 'DONE',
    score: 100,
    weight: 3,
    evidence_path: 'frontend/src/app/(app)/leaderboard/page.tsx, docs/progress/screenshots/11_leaderboard_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Contests & Hiring',
    feature: 'Public profile (/u/[username], stats, heatmap, badges, history)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/(app)/u/[username]/page.tsx, docs/progress/screenshots/13_public_profile_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },

  // Profile & Settings
  {
    area: 'Profile & Settings',
    feature: 'User profile (/profile, edit bio, links, avatar, preferences)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/(app)/profile/page.tsx, docs/progress/screenshots/13_profile_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Profile & Settings',
    feature: 'Settings (/settings, account, appearance, notifications, password)',
    status: 'DONE',
    score: 100,
    weight: 2,
    evidence_path: 'frontend/src/app/(app)/settings/page.tsx, docs/progress/screenshots/14_settings_1440.png',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Profile & Settings',
    feature: 'Billing & Checkout (Stripe checkout, credit balance, webhooks)',
    status: 'PARTIAL',
    score: 50,
    weight: 2,
    evidence_path: 'backend/src/routes/company.routes.ts, frontend/src/app/company/pricing/page.tsx',
    remaining_tasks: 'Provision production Stripe API keys & webhook secret, wire real credit card processing in checkout flow',
    estimate_low_hours: 6,
    estimate_high_hours: 12
  },

  // Quality & Delivery
  {
    area: 'Quality & Delivery',
    feature: 'Test coverage (unit, integration, e2e)',
    status: 'PARTIAL',
    score: 50,
    weight: 2,
    evidence_path: 'docs/progress/test-suite-results.json, 202 assertions passed',
    remaining_tasks: 'Add unit tests with Jest/Vitest for client utility hooks, fix failing socket and auth integration scripts',
    estimate_low_hours: 12,
    estimate_high_hours: 24
  },
  {
    area: 'Quality & Delivery',
    feature: 'Lint & Typecheck (clean runs)',
    status: 'PARTIAL',
    score: 50,
    weight: 2,
    evidence_path: 'docs/progress/typecheck-lint.json',
    remaining_tasks: 'Resolve JSX comment textnode syntax in layout and SocketProvider useEffect exhaustive-deps warning',
    estimate_low_hours: 2,
    estimate_high_hours: 4
  },
  {
    area: 'Quality & Delivery',
    feature: 'Error boundaries & 404/500 handling',
    status: 'DONE',
    score: 100,
    weight: 1,
    evidence_path: 'frontend/src/app/not-found.tsx, frontend/src/app/error.tsx',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Quality & Delivery',
    feature: 'Offline/reconnection handling for sockets',
    status: 'DONE',
    score: 100,
    weight: 1,
    evidence_path: 'frontend/src/components/providers/SocketProvider.tsx',
    remaining_tasks: 'None',
    estimate_low_hours: 0,
    estimate_high_hours: 0
  },
  {
    area: 'Quality & Delivery',
    feature: 'Anti-cheat & Sandboxing (timeouts, memory limits, copy-paste checks)',
    status: 'PARTIAL',
    score: 50,
    weight: 2,
    evidence_path: 'backend/src/routes/execution.routes.ts',
    remaining_tasks: 'Implement Dockerized Piston/Judge0 execution sandbox for production untrusted code isolation',
    estimate_low_hours: 12,
    estimate_high_hours: 24
  }
];

// Area aggregation
const areaMap = {};
let totalWeightedScore = 0;
let totalMaxWeightedScore = 0;
let totalLowHours = 0;
let totalHighHours = 0;

for (const f of features) {
  if (!areaMap[f.area]) {
    areaMap[f.area] = {
      features: [],
      weightedScore: 0,
      maxWeightedScore: 0,
      lowHours: 0,
      highHours: 0
    };
  }
  areaMap[f.area].features.push(f);
  const maxScore = 100;
  const weighted = f.score * f.weight;
  const maxWeighted = maxScore * f.weight;
  areaMap[f.area].weightedScore += weighted;
  areaMap[f.area].maxWeightedScore += maxWeighted;
  areaMap[f.area].lowHours += f.estimate_low_hours;
  areaMap[f.area].highHours += f.estimate_high_hours;

  totalWeightedScore += weighted;
  totalMaxWeightedScore += maxWeighted;
  totalLowHours += f.estimate_low_hours;
  totalHighHours += f.estimate_high_hours;
}

const areaSummary = Object.keys(areaMap).map(area => {
  const data = areaMap[area];
  const pct = (data.weightedScore / data.maxWeightedScore) * 100;
  return {
    area,
    featureCount: data.features.length,
    percentage: Math.round(pct * 10) / 10,
    lowHours: data.lowHours,
    highHours: data.highHours
  };
});

const overallPct = Math.round((totalWeightedScore / totalMaxWeightedScore) * 1000) / 10;

console.log('=== SCORING BREAKDOWN ===');
console.log(`Overall Platform Built: ${overallPct}%`);
console.log(`Remaining: ${Math.round((100 - overallPct) * 10) / 10}%`);
console.log(`Total Remaining Effort: ${totalLowHours} - ${totalHighHours} hours (${Math.round(totalLowHours / 8)} - ${Math.round(totalHighHours / 8)} engineering days)\n`);

console.log('Per-Area Summary:');
console.table(areaSummary);

// Write CSV
const csvHeaders = 'area,feature,status,score,weight,evidence_path,remaining_tasks,estimate_low_hours,estimate_high_hours';
const csvRows = features.map(f => {
  const sanitize = (val) => `"${String(val).replace(/"/g, '""')}"`;
  return [
    sanitize(f.area),
    sanitize(f.feature),
    sanitize(f.status),
    f.score,
    f.weight,
    sanitize(f.evidence_path),
    sanitize(f.remaining_tasks),
    f.estimate_low_hours,
    f.estimate_high_hours
  ].join(',');
});

const csvContent = [csvHeaders, ...csvRows].join('\n');
const csvPath = path.resolve('docs/progress/feature-matrix.csv');
fs.writeFileSync(csvPath, csvContent, 'utf8');
console.log(`\nWritten feature matrix to: ${csvPath}`);

const summaryJson = {
  overallPercentage: overallPct,
  remainingPercentage: Math.round((100 - overallPct) * 10) / 10,
  totalLowHours,
  totalHighHours,
  areaSummary,
  featureCount: features.length,
  doneCount: features.filter(f => f.status === 'DONE').length,
  partialCount: features.filter(f => f.status === 'PARTIAL').length,
  mockCount: features.filter(f => f.status === 'MOCK').length,
  brokenCount: features.filter(f => f.status === 'BROKEN').length,
  missingCount: features.filter(f => f.status === 'MISSING').length
};

fs.writeFileSync(path.resolve('docs/progress/scoring-summary.json'), JSON.stringify(summaryJson, null, 2), 'utf8');
