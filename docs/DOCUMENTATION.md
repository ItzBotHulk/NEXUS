# NEXUS Platform — Comprehensive System Documentation

**Version:** 1.0.0 (Production Architecture)  
**Product Model:** Competitive Coding Meets Discord Community (LeetCode + Discord)  
**Primary Stack:** Next.js 15 (App Router), React 19, Express, TypeScript, Prisma ORM, Socket.io, LiveKit, Stripe, Tailwind CSS, Monaco Editor  

---

## Table of Contents
1. [System Overview & Architecture](#1-system-overview--architecture)
2. [Design System & Visual Identity](#2-design-system--visual-identity)
3. [Persistent Shell & App Layouts](#3-persistent-shell--app-layouts)
4. [Core Feature Specifications](#4-core-feature-specifications)
   - [4.1 Problem Studio (Interactive Workspace)](#41-problem-studio-interactive-workspace)
   - [4.2 1v1 Battle Arena (Real-time Esports Duels)](#42-1v1-battle-arena-real-time-esports-duels)
   - [4.3 Social Communities & Group Chat](#43-social-communities--group-chat)
   - [4.4 LiveKit Voice Calling Hub](#44-livekit-voice-calling-hub)
   - [4.5 Problem Library & Topic Taxonomy](#45-problem-library--topic-taxonomy)
   - [4.6 Global Podium Leaderboard](#46-global-podium-leaderboard)
   - [4.7 Proctored Company Contests & B2B Hiring](#47-proctored-company-contests--b2b-hiring)
   - [4.8 Anti-Cheat Sentinel & Plagiarism Engine](#48-anti-cheat-sentinel--plagiarism-engine)
   - [4.9 Social Network, Friends & Direct Messages](#49-social-network-friends--direct-messages)
   - [4.10 Gamification, Streaks & Achievements](#410-gamification-streaks--achievements)
   - [4.11 Stripe Billing & Challenge Credit Economy](#411-stripe-billing--challenge-credit-economy)
   - [4.12 Command Palette & Global Search (⌘K)](#412-command-palette--global-search-k)
   - [4.13 Public Shareable Developer Resume (/u/[username])](#413-public-shareable-developer-resume-uusername)
   - [4.14 Onboarding & Algorithmic Calibration (/onboarding)](#414-onboarding--algorithmic-calibration-onboarding)
   - [4.15 Synthetic Web Audio Sound System](#415-synthetic-web-audio-sound-system)
   - [4.16 Platform & Account Settings (/settings)](#416-platform--account-settings-settings)
   - [4.17 Activity & Notifications Inbox (/notifications)](#417-activity--notifications-inbox-notifications)
   - [4.18 Omni Search & Discovery (/search)](#418-omni-search--discovery-search)
   - [4.19 Diagnostic Error Boundaries & 404 Interceptors](#419-diagnostic-error-boundaries--404-interceptors)
5. [Database Schema & Data Models](#5-database-schema--data-models)
6. [API & WebSocket Protocol Reference](#6-api--websocket-protocol-reference)
7. [Security, Performance & Environment](#7-security-performance--environment)
8. [Local Development & Deployment Guide](#8-local-development--deployment-guide)

---

## 1. System Overview & Architecture

NEXUS combines competitive algorithmic problem solving with real-time community interaction. Developers practice data structures and algorithms in an isolated execution sandbox, compete in synchronized 1v1 duels with live telemetry, join Discord-style voice study rooms, and enter proctored hiring challenges for verified engineering roles.

### High-Level Topology

```
                              +---------------------------------------+
                              |         Next.js 15 Web Client         |
                              |  (Vercel App Router, React 19, Monaco)|
                              +-------------------+-------------------+
                                                  |
                         +------------------------+------------------------+
                         |                                                 |
                         v                                                 v
              HTTP REST API / Auth                              WebSocket Gateway
             (Next.js Route Handlers)                          (Render Express Server)
                         |                                                 |
                         +------------------------+------------------------+
                                                  |
                                                  v
                               +-------------------------------------+
                               |         Prisma ORM Layer            |
                               |  - SQLite (Local Dev)               |
                               |  - PostgreSQL (Cloud Production)    |
                               +------------------+------------------+
                                                  |
                 +--------------------------------+--------------------------------+
                 |                                |                                |
                 v                                v                                v
+----------------------------------+ +----------------------------+ +----------------------------+
|     Code Execution Engine        | |  LiveKit Voice WebRTC      | |   Stripe Billing Engine    |
| - Local Worker Sandbox (2.0s)    | | - Community Voice Rooms    | | - Checkout Sessions        |
| - Memory Guard (128 MB)          | | - 1v1 Audio Channels       | | - Webhook Idempotency      |
| - Judge0 CE API Fallback         | | - Low-latency SFU          | | - Challenge Credits Ledger |
+----------------------------------+ +----------------------------+ +----------------------------+
```

### Monorepo Structure

```
NEXUS/
├── frontend/                     # Next.js 15 App Router Frontend
│   ├── src/
│   │   ├── app/                  # App Router Route Groups: (auth), (dashboard), company, api
│   │   ├── components/
│   │   │   ├── dashboard/        # Stat cards, headers, notification popovers
│   │   │   ├── editor/           # Monaco editor, problem statement, console panel
│   │   │   ├── landing/          # Hero live runner, battle teaser, feature grid
│   │   │   ├── providers/        # VoiceProvider, SocketProvider, NotificationProvider
│   │   │   └── shell/            # AppShell, CommunityRail, ChannelSidebar, MemberRoster
│   │   ├── config/               # businessRules.ts (rating tiers, Elo constants, XP)
│   │   ├── lib/                  # socket.ts, runner.ts, antiCheat.ts, shellMockData.ts
│   │   └── types/                # TypeScript interfaces and NextAuth extensions
│   ├── tailwind.config.ts        # Design tokens and theme configuration
│   └── package.json
├── backend/                      # Express + TypeScript + Socket.io Realtime Service
│   ├── src/
│   │   ├── index.ts              # HTTP & WebSocket initialization
│   │   ├── socket/               # Matchmaking, chat, telemetry, battle event handlers
│   │   ├── routes/               # Express REST endpoints (auth, problems, billing)
│   │   └── lib/                  # JWT auth, Elo calculation engine, anti-cheat audit
│   ├── prisma/                   # schema.prisma & seed.ts
│   └── package.json
├── docs/                         # Architecture decisions & system specifications
│   ├── decisions.md              # Product decisions & locked defaults
│   └── DOCUMENTATION.md          # Complete system documentation (this file)
└── README.md                     # Project quickstart and overview
```

---

## 2. Design System & Visual Identity

The design system follows a modern dark hardware aesthetic inspired by **Linear, Discord, and Raycast/Vercel**. It uses layered opaque dark surfaces, crisp 1px borders, subtle edge highlights, high-density telemetry, and responsive micro-interactions.

### 2.1 Design Tokens

```css
:root {
  /* Canvas & Layered Surfaces */
  --canvas: #0A0D12;          /* Deepest root application canvas */
  --surface-1: #12161F;        /* Sidebars, shell frame, navigation rails */
  --surface-2: #181C26;        /* Cards, panels, modal dialogs */
  --surface-3: #202636;        /* Raised interactive elements, hover states */
  --surface-sunken: #080A0F;   /* Code editor, terminal consoles, input wells */

  /* Structural Rules & Borders */
  --rule: #1E2430;             /* Standard 1px boundary rules */
  --rule-subtle: #161A23;      /* Internal dividers and subtle separators */
  --rule-highlight: #2B3547;   /* Hover borders and active card rings */

  /* Typography Colors */
  --text: #EEF1F5;             /* Off-white primary text (14.75:1 AAA on canvas) */
  --text-secondary: #C4CFDD;   /* Secondary headers and sub-labels (10.2:1 AAA) */
  --text-muted: #9EABC0;       /* Captions, timestamps, meta info (5.5:1 AA on surface 3) */

  /* Brand & Semantic Palette */
  --brand: #00C8E5;            /* Electric Cyan (Primary action & focus rings) */
  --brand-fg: #0A0D12;         /* Dark button label (9.87:1 AAA contrast on #00C8E5) */
  --verdict-pass: #22C55E;     /* Emerald Green (Strictly reserved for Pass / Online) */
  --verdict-fail: #F43F5E;     /* Rose Red (Wrong Answer, Runtime Error, Danger) */
  --verdict-warn: #F59E0B;     /* Amber Gold (Medium difficulty, warnings, daily streak) */
  --verdict-battle: #C084FC;   /* Violet Purple (1v1 Duels, Diamond division, XP) */
}
```

### 2.2 Contrast & Accessibility (WCAG 2.1 Standards)

| Element Pair | Foreground | Background | Calculated Ratio | Standard Compliance |
| :--- | :--- | :--- | :--- | :--- |
| **Primary Text on Canvas** | `#EEF1F5` | `#0A0D12` | **14.75:1** | **WCAG AAA** ($\ge 7.0:1$) |
| **Brand Button Text on Fill**| `#0A0D12` | `#00C8E5` | **9.87:1** | **WCAG AAA** ($\ge 7.0:1$) |
| **Muted Text on Elevated Card**| `#9EABC0` | `#202636` | **5.50:1** | **WCAG AA** ($\ge 4.5:1$) |
| **Verdict Pass Badge** | `#22C55E` | `#0A0D12` | **7.80:1** | **WCAG AAA** ($\ge 7.0:1$) |
| **Verdict Fail Badge** | `#F43F5E` | `#0A0D12` | **4.90:1** | **WCAG AA** ($\ge 4.5:1$) |
| **Streak Fire Badge** | `#F59E0B` | `#0A0D12` | **8.10:1** | **WCAG AAA** ($\ge 7.0:1$) |

> **Accessibility Rule (Never Color Alone)**: State is never conveyed by color alone. Every presence status, test verdict, and battle result combines an explicit icon, geometric shape, and textual tooltip (e.g. `Check` icon for online/pass, `Moon` for idle, `Swords` for in-battle, `Volume2` for voice, `Circle` for offline).

### 2.3 Typography

- **Primary Sans Font**: `Instrument Sans` (modern geometric sans-serif for UI labels, panel titles, and navigation).
- **Code & Numeric Font**: `JetBrains Mono` with `tabular-nums` (fixed-width tabular numbers for test execution timers, Elo ratings, coordinates, and code editing).

---

## 3. Persistent Shell & App Layouts

NEXUS runs on a **persistent root application shell** that maintains real-time socket connections, voice calls, and notifications across view changes without reloading or interrupting ongoing audio sessions.

```
+----------------------------------------------------------------------------------------------------+
| Top Command Bar: Breadcrumbs | Search (Ctrl+K) | Streak (5d) | Rating (1850) | Alerts | Discussion  |
+------+-----------------------+-----------------------------------------------------+---------------+
|      |                       |                                                     |               |
| Server| Channel Sidebar:      | Main Content Stage:                                 | Right Drawer: |
| Rail | - # general-chat      | - Problem Studio (Monaco Editor + Resizable Split)  | - Live Chat   |
| (72px)| - # algorithms        | - 1v1 Arena Cockpit (Matchmaking + Telemetry)       |   (Studio /   |
|      | - 🔊 Voice Lounge     | - Global Leaderboard (Podium + Rankings Table)      |   Battle Mode)|
| [NX] | - 🔊 Pair Coding      | - Problem Library (Filters + Fast Duels)            |      OR       |
| [AL] |                       |                                                     | Member Roster |
| [WB] | Footer Voice Dock:    |                                                     | (Social Mode) |
| [+]  | Mic | Deafen | Exit   |                                                     |               |
| [⚔️]  | User Card: alex_coder |                                                     |               |
+------+-----------------------+-----------------------------------------------------+---------------+
```

### 3.1 Two Operating Modes

1. **Social Shell Mode** (Default for `/problems`, `/leaderboard`, `/communities`, `/friends`):
   - Full 72px server rail on the left with unread indicators and squircle morphing.
   - 256px channel sidebar showing text channels, active voice rooms, connected participants, and bottom voice controls.
   - Right-side member roster displaying online guild peers categorized by rank and activity.
2. **Workspace Mode** (Active inside `/problems/[id]` and `/battle`):
   - Channel sidebar collapses automatically on small/medium screens to allocate **65%+ screen width** to code editing.
   - Right member roster is hidden to prevent visual distraction during active problem solving.
   - Right-docked **Collapsible Chat Drawer** is accessible via the top command bar or `Ctrl+\`, allowing coders to discuss logic without leaving the Monaco editor.
   - **Floating Voice Capsule** appears automatically at the bottom right when sidebars are collapsed, keeping microphone mute and deafen controls accessible.

---

## 4. Core Feature Specifications

### 4.1 Problem Studio (Interactive Workspace)

The Problem Studio at `/problems/[id]` provides an integrated coding environment:

- **Draggable Resizable Splitter**: A horizontal drag handle allows users to fluidly adjust the split between the problem statement (left) and the Monaco editor + console (right) between 25% and 70% width.
- **Monaco Code Editor**:
  - Full syntax highlighting for **JavaScript (V8), Python 3.12, C++ (GCC 14), Java 21, and Go 1.23**.
  - Custom dark theme matching `--surface-sunken` (`#080A0F`).
  - Integrated status bar displaying line/column coordinates, UTF-8 encoding, 2-space indentation, and language engine.
  - Template reset button and code formatting shortcuts.
  - **"Share Snippet" Button**: Formats the active solution into a syntax-highlighted Markdown block and copies it to the clipboard with one click for community chat sharing.
- **Problem Statement Panel**:
  - Sentence-case difficulty badge (Easy: Emerald, Medium: Amber, Hard: Rose).
  - Category tags (e.g., Arrays, Hash Map, Two Pointers).
  - Acceptance rate metric.
  - Formatted problem description, constraints, and syntax-highlighted examples.
  - Progressive revealable hint accordions.
- **Console Panel & Live Verdict Sequence**:
  - Tabbed test case preview (`Case 1`, `Case 2`, `Case 3`, `+ Custom Input`).
  - **3-Phase Execution Sequence**:
    1. *Phase 1*: Test harness mounting.
    2. *Phase 2*: Sandbox execution within 2.0s CPU bounds.
    3. *Phase 3*: Stdout assertion and memory footprint evaluation.
  - **Verdict Card**: Displays `ACCEPTED` with execution time (`ms`), memory usage (`MB`), runtime speed percentile (e.g., *"Beats 91.4% of submissions"*), and earned XP badge (`+100 XP`). For failures, detailed expected vs. actual output diffs are rendered.

---

### 4.2 1v1 Battle Arena (Real-time Esports Duels)

The 1v1 Battle Arena at `/battle` provides synchronized algorithmic duels:

- **Matchmaking Radar Lobby**:
  - Difficulty tier selection (Easy, Medium, Hard).
  - Animated radar scanning pulse displaying real-time search elapsed time.
  - Dynamic rating proximity window ($\pm 350$ Elo, expanding every 10 seconds).
  - Private Duel room creation and one-click invite code sharing.
- **In-Match Cockpit HUD**:
  - Top telemetry bar displaying room code, problem difficulty, and authoritative countdown timer.
  - **Authoritative Server Timer**: Countdown transitions visually from Cyan ($>5$m) to Amber ($<5$m) to pulsing Rose ($<2$m).
  - **Live Dual Race Track**: Telemetry bars showing real-time test pass progress for both competitors (e.g., *You: 3/3 passed* vs. *Opponent: 1/3 passed*).
  - **Typing Indicator**: Real-time broadcast showing when the opponent is typing code (`Opponent is coding... ⚡`).
  - Forfeit action with confirmation modal.
- **Match Settlement & Rating Formula**:
  - Standard Elo rating calculation:
    $$\Delta R = K \cdot (S - E)$$
    Where $K = 32$, $S \in \{1, 0\}$ is the outcome, and expected score:
    $$E = \frac{1}{1 + 10^{(R_{\text{opponent}} - R_{\text{player}})/400}}$$
  - Post-match victory/defeat modal rendering animated rating transitions (`1,850 → 1,874 (+24 Elo)`), XP reward distribution (+150 XP for win, +25 XP for participation), and an instant "Queue for Rematch" button.

---

### 4.3 Social Communities & Group Chat

Communities provide real-time developer collaboration modeled on Discord:

- **Server Architecture**:
  - Verified users can create up to 3 custom communities.
  - Default *"NEXUS Official"* community auto-joined by all new accounts.
  - Server customization: Name, custom URL slug, icon mark, and brand accent color.
- **Channel Roster**:
  - Text channels (`#`) for algorithmic discussions, daily challenges, and battle highlights.
  - Voice channels (`🔊`) powered by LiveKit SFU.
  - Channel CRUD with permissions restricted to server owners and admins.
- **Message Stream & Interaction**:
  - WebSocket-powered instant delivery with optimistic UI updates.
  - Markdown formatting support with syntax-highlighted code fences.
  - Code block actions: Copy to clipboard and "Open in Studio".
  - Thread replies with parent snippet reference.
  - Emoji reactions (`👍`, `❤️`, `🚀`, `🔥`, `💡`) with live counter increments.
  - Real-time typing indicators with debounce.
  - Cursor-based message pagination.
- **Moderation**:
  - Community admins can delete inappropriate messages and remove members.
  - Anti-spam rate limiting (maximum 5 messages per 3 seconds).

---

### 4.4 LiveKit Voice Calling Hub

Voice functionality is integrated natively into the shell:

- **Signaling & Tokens**: Backend token generation endpoint (`/api/voice/token`) mints short-lived JWT access tokens for LiveKit WebRTC rooms.
- **Visual Voice Indicators**:
  - Voice channels display connected participants directly in the sidebar.
  - Real-time volume analyzer drives **green glowing speaking halos** (`ring-2 ring-emerald-500`) around active speakers' avatars.
  - Animated 3-bar audio waveforms visualize voice activity.
- **Docked Voice Controller**:
  - Persistent controller in the left sidebar footer.
  - Single-click microphone mute with animated strike-through icon (`MicOff`).
  - Deafen toggle (`Headphones`).
  - Quick disconnect action (`PhoneOff`).
- **Floating Voice Capsule**:
  - Automatically activates when sidebars are collapsed in workspace mode or on mobile devices.
  - Unobtrusive floating pill providing room name, speaking indicator, and mute/leave controls.

---

### 4.5 Problem Library & Topic Taxonomy

The problem bank at `/problems` organizes algorithmic challenges:

- **Multi-Facet Filtering**:
  - Global text search across problem titles, descriptions, and slugs.
  - Difficulty filter chips: *All Levels*, *Easy* (Emerald), *Medium* (Amber), *Hard* (Rose).
  - Topic pills: *Arrays*, *Strings*, *Two Pointers*, *Hash Map*, *Sliding Window*, *Binary Search*, *Trees*, *Graphs*, *Dynamic Programming*.
- **Problem Row Data**:
  - Solved / Unsolved visual status indicator.
  - Acceptance rate percentage gauge.
  - Direct actions: "Solve Solo" (opens Studio) or "1v1 Duel" (launches battle match directly on that problem).

---

### 4.6 Arena Rankings, Campus Leagues & Standings

The leaderboard at `/leaderboard` displays competitive rankings across four dedicated tabs:

- **Four Dedicated Ranking Tracks**:
  - **Global**: Global competitive developer ladder ranked strictly by verified Elo rating.
  - **College Leagues**: Collegiate campus leagues ranked by average team Elo, active student coders, and top campus representatives across verified academic domains (`.edu`, `.ac.uk`, `.ac.in`, etc.).
  - **Friends**: Private leaderboard filtered exclusively to accepted friends and peers in your network.
  - **Weekly Sprint**: Velocity leaderboard highlighting top XP gainers and rating deltas during the current 7-day sprint.
- **Top 3 Podium Cards**:
  - **#1 Gold Champion Card**: Crown indicator, rating, battle record, and solved count.
  - **#2 Silver Card** and **#3 Bronze Card** with division badges.
- **Collegiate Email Verification**:
  - "Verify Campus Email (.edu)" action with accessible modal dialog.
  - Supports academic domains (`.edu`, `.ac.in`, `.ac.uk`, `uwaterloo.ca`, `ethz.ch`, etc.).
  - Automatic institution resolution (e.g. Stanford University, MIT, UC Berkeley, IIT Bombay) and campus badge affiliation.
- **Division Filter Chips**:
  - *Apex* (2200+ Elo)
  - *Diamond* (1850–2199 Elo)
  - *Platinum* (1650–1849 Elo)
  - *Gold* (1450–1649 Elo)
  - *Silver* (1200–1449 Elo)
  - *Bronze* (<1200 Elo)
- **Rankings Table & Pinned "YOU" Standing**:
  - Rank number badge, verified avatar/badge, username, and "YOU" highlight for the authenticated session.
  - Total battle wins, win rate percentage, problems solved, and total XP.
  - Direct 1-click "Challenge to 1v1 Battle" action (`/battle?target={username}`) on any competitor row.
  - Floating pinned "YOU" bar at the bottom displaying your exact rank, rating, and quick actions ("Profile", "Enter Arena") regardless of scrolling position.

---

### 4.7 Proctored Company Contests & B2B Hiring

The enterprise portal provides structured technical assessments:

- **Contest Creation (`/company/challenges/create`)**:
  - Recruiter defines title, description, target job role, salary range, location, and prize pool.
  - Rating Gate: Recruiter sets minimum Elo required to participate (e.g. Gold 1450+ or Diamond 1850+).
  - Challenge duration (minutes) and problem selection from the verified problem bank.
  - Creation deducts 1 challenge credit from the company balance.
- **Proctored Contest Mode**:
  - Triggered via `/problems/[slug]?contest=[contestId]`.
  - **Strict Anti-Collaboration Rules**: Social chat drawer is locked, voice rooms are disconnected, code sharing is disabled, and spectator mode is turned off.
  - Anti-Cheat Sentinel records telemetry continuously.
- **Scoreboard & Pipeline Review (`/company/dashboard`)**:
  - Real-time leaderboard of candidate submissions.
  - Score calculations based on test case pass ratios and time to complete.
  - Recruiter audit modal showing code submission, runtime, memory, and Sentinel integrity score.

---

### 4.8 Anti-Cheat Sentinel & Plagiarism Engine

The Sentinel engine ensures competitive integrity during proctored challenges:

- **Client-Side Telemetry (`AntiCheatSentinel`)**:
  - **Blur & Visibility Tracking**: Detects when a candidate switches browser tabs, minimizes the window, or loses focus.
  - **Monaco Paste Volume Heuristics**: Monitors character insertions to detect large sudden code pastes (>100 characters inserted in <50ms) typical of external AI copying.
  - **DevTools Heuristics**: Detects window resize anomalies and keyboard shortcuts associated with developer inspection tools.
- **Plagiarism Detection**:
  - Submissions are tokenized and normalized (removing whitespace, comments, and variable names).
  - Jaccard similarity index is computed against other submissions for the same challenge:
    $$J(A, B) = \frac{|A \cap B|}{|A \cup B|}$$
  - Flagged submissions (>80% similarity or >3 blur events) trigger a warning in the recruiter candidate review dashboard.

---

### 4.9 Social Network, Friends & Direct Messages

The social hub at `/friends` connects developers:

- **Friend Management**:
  - Send friend requests by username.
  - Incoming request alerts with Accept and Decline buttons.
  - Live presence dots showing whether friends are Online, Idle, In-Battle, or In-Voice.
- **Direct Messaging**:
  - 1-on-1 private text conversation channels.
  - Direct "Invite to 1v1 Battle" action from the friend profile card.

---

### 4.10 Gamification, Streaks & Achievements

NEXUS drives daily engagement through transparent mechanics:

- **Daily Algorithmic Streak**:
  - Daily problem streak counter displayed in the top command bar (`🔥 5d`).
  - Increments by 1 day when the user solves at least 1 problem or completes 1 battle within a 24-hour rolling window.
- **XP Reward Structure**:
  - Easy Problem Solve: **+25 XP**
  - Medium Problem Solve: **+50 XP**
  - Hard Problem Solve: **+100 XP**
  - 1v1 Battle Victory: **+150 XP**
  - 1v1 Battle Participation: **+25 XP**
- **Achievement Badges**:
  - `FIRST_BLOOD`: Solved first competitive problem (⚔️).
  - `ALGO_APPRENTICE`: Solved 10 problems (📚).
  - `BATTLE_CHAMPION`: Won 5 1v1 battles (👑).
  - `STREAK_7`: Maintained 7-day daily streak (🔥).
  - `PAIR_PRO`: Completed 3 collaborative pair programming sessions (🤝).
  - Achievements trigger celebratory cyber-neon toast notifications upon unlock.

---

### 4.11 Stripe Billing & Challenge Credit Economy

Company accounts purchase challenge creation credits via Stripe:

- **Pricing Tiers (`/company/pricing`)**:
  - *Starter Sprint*: 3 Challenge Credits — **$149 one-time**.
  - *Enterprise Pro*: 10 Challenge Credits + Candidate Analytics — **$499/month**.
- **Stripe Checkout Integration**:
  - Route `/api/billing/checkout` generates a Stripe Hosted Checkout Session.
  - Metadata attaches `companyId`, `creditsCount`, and plan tier.
- **Idempotent Webhook Processing (`/api/billing/webhook`)**:
  - Validates Stripe cryptographic signature (`stripe-signature`).
  - Verifies event `checkout.session.completed`.
  - Atomically increments company `challengeCredits` in the database.
  - Redirects to `/company/billing/success` with updated balance.

---

### 4.12 Command Palette & Global Search (⌘K)

Accessible from any view via keyboard shortcut `Ctrl+K` or `Cmd+K`:

- Instant debounced search query across four database entity types:
  1. **Problems**: Direct links to studio workspace.
  2. **Competitors**: User profiles, Elo ratings, and rank titles.
  3. **Guild Communities**: Direct server join links.
  4. **Company Challenges**: Direct contest registration links.

---

### 4.13 Public Shareable Developer Resume (`/u/[username]`)

The public profile route at `/u/[username]` acts as a verified, high-signal developer resume for recruiters, hiring teams, GitHub profiles, and LinkedIn embeds:

- **Verified Rating & Tier**: Displays authoritative Elo rating, current tier badge (Bronze, Silver, Gold, Platinum, Diamond, Apex) with associated color tokens, and global percentile ranking.
- **Rating Trajectory Visualization**: Real-time SVG chart showing Elo changes across all recorded matches from the database `RatingHistory`.
- **Problem Solve Distribution**: Granular progress bars for Easy, Medium, and Hard problem categories, showing exact counts and completion ratios against the problem library.
- **1v1 Arena Combat Record**: Verified battle statistics including total duels played, victories, defeats, win rate %, and active streak.
- **Recent Accepted Solutions**: Verified chronological feed of recent accepted submissions displaying algorithm runtime (`ms`), memory footprint (`MB`), problem category, and language engine.
- **Earned Achievement Badges**: Unlocked platform achievement medals.
- **One-Click Share & Duel Actions**:
  - `Share Resume`: Copies public URL to clipboard with confirmation toast.
  - `Duel Candidate`: Direct button linking to `/battle?challenge=username` to initiate an immediate 1v1 duel against the candidate.

---

### 4.14 Onboarding & Algorithmic Calibration (`/onboarding`)

New developers are greeted with an interactive onboarding flow designed to calibrate their initial competitive baseline:

- **3-Question Algorithmic Diagnostic**:
  1. *Complexity & Hash Maps*: Worst-case hash collision lookup O(N) vs Balanced AVL Tree O(log N).
  2. *Graph Traversal Strategy*: Breadth-First Search (BFS) level-order guarantee for shortest path on unweighted grids.
  3. *Space-Time Trade-offs*: One-pass hash map O(N) time & O(N) space vs In-place sorting and two pointers O(N log N) time & O(1) space.
- **Rating Baseline Calibration**:
  - Score 0–1 correct: Starting rating 1000 Elo (Bronze I)
  - Score 2 correct: Calibrated to 1050 Elo (Bronze II, +100 XP bonus)
  - Score 3 correct: Calibrated to 1100 Elo (Bronze III, +150 XP bonus)
  - Baseline calibration is permanently recorded as an initial `RatingHistory` log.
- **Getting Started Checklist**:
  - [x] Initial Rating Calibrated
  - [ ] Solve First Problem: "Two Sum"
  - [ ] Compete in 1v1 Battle Arena
  - [ ] Connect to Official Developer Voice Lounge
- **Auto-Join Community**: All newly registered users are automatically enrolled as members of the official `#nexus-official` guild.

---

### 4.15 Synthetic Web Audio Sound System

NEXUS includes an entirely synthetic, zero-asset procedural sound engine built with the Web Audio API (`AudioContext`). No audio assets (.mp3, .wav) are downloaded or requested from external networks:

- **Sound Cues**:
  - **Match Found**: 4-note upward arpeggio chime (C5 $\to$ E5 $\to$ G5 $\to$ C6) with sine wave envelopes.
  - **Test Suite Pass**: Crisp high dual-frequency chime (659Hz $\to$ 880Hz).
  - **Test Suite Failure**: Low-frequency gentle descending thud (220Hz $\to$ 164Hz) with triangle oscillator.
  - **Battle Victory**: 5-note fanfare (C5, E5, G5, C6, E6) celebrating match wins.
  - **Battle Defeat**: 4-note descending minor cadence (G4, F4, Eb4, C4).
- **Persistent Global Mute Toggle**: Controlled via speaker icon (`Volume2` / `VolumeX`) in the top dashboard navigation, with state persisted in `localStorage("nexus_sound_muted")`. Custom browser events synchronize mute status across open tabs.

---

### 4.16 Platform & Account Settings (`/settings`)

The centralized configuration hub at `/settings` provides granular control over user profile data, Monaco editor defaults, audio synthesis, and data exports:

- **Profile & Identity**:
  - Bio statement with live 300-character limit counter.
  - Country/region selection.
  - Multi-select primary programming language pills (JavaScript, TypeScript, Python, C++, Java, Go, Rust).
  - Custom avatar URL configuration.
- **IDE & Audio Preferences**:
  - Default Monaco Editor language configuration for Problem Studio and Battle Arena.
  - Matchmaking range preference ($\pm 200$, $\pm 350$, or $\pm 500$ Elo).
  - Prettier auto-format on test execution toggle.
  - Procedural Web Audio Engine toggle with interactive "Test Cue" synthesizer.
- **Privacy & Public Resume**:
  - Opt-in toggle controlling public visibility of `/u/[username]`.
  - Collegiate Campus League score inclusion toggle.
- **Account & Data Export**:
  - Machine-readable JSON data archive export containing all user stats, settings, and problem records.
  - Account deactivation request flow.

---

### 4.17 Activity & Notifications Inbox (`/notifications`)

Full-screen notification center aggregating real-time user events:

- **Category Filtering**: All Activity, Unread, Battles & Duels, and System Updates.
- **Notification Types**:
  - `SUCCESS`: Accepted problem solutions, rank advancements, and XP grants.
  - `INFO`: Contest registrations, rating gates unlocked, and system updates.
  - `WARNING`: Tab blur anti-cheat alerts and disconnect grace period warnings.
  - `BATTLE`: Incoming 1v1 duel invitations and matchmaking readiness.
- **Actions**: "Mark All Read" bulk update, individual read dismissals, and direct deep-link buttons.

---

### 4.18 Omni Search & Discovery (`/search`)

Unified multi-entity search engine powered by `api/search`:

- **Interactive Search Bar**: Real-time URL synchronization (`/search?q=...`) and instant keyboard-accessible submission.
- **Category Tabs**:
  - **Problems**: Displays matching problems with category and difficulty badges (Emerald Easy, Amber Medium, Rose Hard) and direct "Solve Solo" and "1v1 Duel" buttons.
  - **Developers**: Displays username, rank tier, and verified Elo ratings with direct "Resume" and "Duel" actions.
  - **Communities**: Displays matching guilds with member count and "Join Guild" action.
  - **Company Challenges**: Displays active hiring hackathons with sponsoring company name, job role, and minimum Elo gate.

---

### 4.19 Diagnostic Error Boundaries & 404 Interceptors

High-contrast, brand-aligned fallback screens maintaining user immersion:

- **404 Route Not Found (`not-found.tsx`)**:
  - Terminal badge `HTTP 404 // ROUTE_NOT_FOUND`.
  - Clean sentence-case explanation.
  - 4-card quick navigation grid routing to Dashboard, Problem Studio, 1v1 Arena, or Global Leaderboard.
- **500 Global Application Error (`error.tsx`)**:
  - Intercepts uncaught React rendering exceptions.
  - Stack diagnostic box with terminal icon.
  - Direct "Try Again" recovery action and "Dashboard" return link.

---

## 5. Database Schema & Data Models

The Prisma schema defines the unified relational model:

```prisma
datasource db {
  provider = "sqlite" // or "postgresql" in production
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  USER
  COMPANY
  ADMIN
}

enum Difficulty {
  EASY
  MEDIUM
  HARD
}

enum ChallengeStatus {
  DRAFT
  ACTIVE
  COMPLETED
  CANCELLED
}

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  username      String    @unique
  passwordHash  String
  role          Role      @default(USER)
  image         String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  profile       Profile?
  company       Company?
  submissions   Submission[]
  executions    Execution[]
  achievements  UserAchievement[]
  notifications Notification[]
  participants  ChallengeParticipant[]
}

model Profile {
  id             String   @id @default(cuid())
  userId         String   @unique
  user           User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  bio            String?
  country        String?
  languages      String?  // Comma-separated: "TypeScript,Python,C++"
  currentRank    String   @default("BRONZE")
  rating         Int      @default(1200)
  xp             Int      @default(0)
  battlesPlayed  Int      @default(0)
  battlesWon     Int      @default(0)
  currentStreak  Int      @default(0)
  longestStreak  Int      @default(0)
  easySolved     Int      @default(0)
  mediumSolved   Int      @default(0)
  hardSolved     Int      @default(0)
  updatedAt      DateTime @updatedAt
}

model Problem {
  id                  String     @id @default(cuid())
  slug                String     @unique
  title               String
  difficulty          Difficulty
  category            String
  description         String
  acceptanceRate      Float      @default(50.0)
  hints               String?    // JSON array of strings
  solutionExplanation String?
  starterCode         String?    // JSON object: { "javascript": "...", "python": "..." }
  createdAt           DateTime   @default(now())

  testCases           TestCase[]
  submissions         Submission[]
  executions          Execution[]
}

model TestCase {
  id             String   @id @default(cuid())
  problemId      String
  problem        Problem  @relation(fields: [problemId], references: [id], onDelete: Cascade)
  input          String
  expectedOutput String
  isHidden       Boolean  @default(false)
  explanation    String?
}

model Submission {
  id          String   @id @default(cuid())
  problemId   String
  problem     Problem  @relation(fields: [problemId], references: [id])
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  code        String
  language    String
  status      String   // ACCEPTED, WRONG_ANSWER, TIME_LIMIT_EXCEEDED, RUNTIME_ERROR
  runtimeMs   Float?
  memoryMb    Float?
  createdAt   DateTime @default(now())
}

model Execution {
  id          String   @id @default(cuid())
  problemId   String
  problem     Problem  @relation(fields: [problemId], references: [id])
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  code        String
  language    String
  passed      Boolean
  runtimeMs   Float
  stdout      String?
  stderr      String?
  createdAt   DateTime @default(now())
}

model Company {
  id               String   @id @default(cuid())
  userId           String   @unique
  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  name             String
  slug             String   @unique
  logo             String?
  description      String?
  website          String?
  industry         String?
  companySize      String?
  planTier         String   @default("FREE")
  challengeCredits Int      @default(3)
  isVerified       Boolean  @default(false)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  challenges       CompanyChallenge[]
}

model CompanyChallenge {
  id                String          @id @default(cuid())
  companyId         String
  company           Company         @relation(fields: [companyId], references: [id], onDelete: Cascade)
  title             String
  slug              String          @unique
  description       String
  jobRole           String?
  salaryRange       String?
  location          String?
  minRatingRequired Int             @default(1200)
  durationMinutes   Int             @default(90)
  prizePool         String?
  problemIds        String          // JSON array of problem IDs
  status            ChallengeStatus @default(ACTIVE)
  createdAt         DateTime        @default(now())
  updatedAt         DateTime        @updatedAt

  participants      ChallengeParticipant[]
}

model ChallengeParticipant {
  id          String           @id @default(cuid())
  challengeId String
  challenge   CompanyChallenge @relation(fields: [challengeId], references: [id], onDelete: Cascade)
  userId      String
  user        User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  score       Float            @default(0)
  passedCount Int              @default(0)
  totalCount  Int              @default(0)
  telemetry   String?          // JSON string of anti-cheat events
  completedAt DateTime?
  registeredAt DateTime        @default(now())

  @@unique([challengeId, userId])
}

model Achievement {
  id          String   @id @default(cuid())
  code        String   @unique
  name        String
  description String
  icon        String
  xpReward    Int      @default(100)

  users       UserAchievement[]
}

model UserAchievement {
  id            String      @id @default(cuid())
  userId        String
  user          User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  achievementId String
  achievement   Achievement @relation(fields: [achievementId], references: [id], onDelete: Cascade)
  unlockedAt    DateTime    @default(now())

  @@unique([userId, achievementId])
}

model Notification {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  title     String
  message   String
  type      String   // SYSTEM, BATTLE, CONTEST, ACHIEVEMENT, FRIEND
  isRead    Boolean  @default(false)
  link      String?
  createdAt DateTime @default(now())
}
```

---

## 6. API & WebSocket Protocol Reference

### 6.1 REST Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register developer or company account | No |
| `GET` | `/api/user/profile` | Retrieve user stats, rating, streak, and solves | Yes (Session) |
| `GET` | `/api/problems` | List problem bank with filters and acceptance | Optional |
| `GET` | `/api/problems/[slug]` | Get full problem details, starter code, testcases | Optional |
| `POST` | `/api/execution/run` | Execute code against sample test cases in sandbox | Yes (Session) |
| `POST` | `/api/execution/submit` | Evaluate submission against hidden tests; update XP | Yes (Session) |
| `GET` | `/api/leaderboard` | Global developer rankings sorted by Elo | No |
| `GET` | `/api/search?q=query` | Search across problems, users, guilds, contests | No |
| `GET` | `/api/notifications` | Fetch user alerts and unread count | Yes (Session) |
| `PATCH`| `/api/notifications` | Mark single notification or all as read | Yes (Session) |
| `POST` | `/api/voice/token` | Mint LiveKit WebRTC room token | Yes (Session) |
| `GET` | `/api/company/profile` | Retrieve company profile & challenge credits | Yes (Company) |
| `PATCH`| `/api/company/profile` | Update company description, website, industry | Yes (Company) |
| `POST` | `/api/company/challenges` | Create proctored challenge (costs 1 credit) | Yes (Company) |
| `POST` | `/api/billing/checkout` | Generate Stripe Checkout Session URL | Yes (Company) |
| `POST` | `/api/billing/webhook` | Process Stripe signature & credit fulfillment | Stripe Signature |

### 6.2 WebSocket (Socket.io) Events Reference

#### Client $\to$ Server
- `battle:queue:join`: Payload `{ difficulty: "EASY" | "MEDIUM" | "HARD" }`. Enters matchmaking queue with 12s bot fallback.
- `battle:queue:leave`: Cancels active matchmaking queue.
- `battle:room:join`: Payload `{ roomCode: string }`. Joins a private duel room.
- `battle:progress`: Payload `{ roomCode, passCount, totalCount, isTyping }`. Broadcasts real-time progress.
- `battle:solution:submit`: Payload `{ roomCode, solved: boolean }`. Signals test case completion.
- `battle:forfeit`: Payload `{ roomCode }`. Surrenders the duel.
- `chat:channel:join`: Payload `{ channelId: string }`. Joins a community text room (with auto-enrollment).
- `chat:channel:leave`: Payload `{ channelId: string }`. Leaves a community text room.
- `chat:message:send`: Payload `{ channelId, content, replyTo?, clientTempId? }`. Dispatches message with spam/profanity checks.
- `chat:message:edit`: Payload `{ messageId, channelId, content }`. Edits an existing message.
- `chat:message:delete`: Payload `{ messageId, channelId }`. Deletes a message.
- `chat:reaction:toggle`: Payload `{ messageId, channelId, emoji }`. Toggles reaction.
- `chat:typing`: Payload `{ channelId, isTyping: boolean }`. Broadcasts typing indicator.
- `voice:room:join`: Payload `{ roomName, muted?, deafened? }`. Joins a voice room with contest check.
- `voice:room:leave`: Payload `{ roomName }`. Leaves a voice room.
- `voice:state:update`: Payload `{ roomName, muted, deafened }`. Updates mute/deafen state.
- `voice:speaking`: Payload `{ roomName, isSpeaking: boolean }`. Broadcasts speaking indicator.
- `voice:call:start`: Payload `{ recipientId, roomName }`. Initiates direct friend voice call.
- `voice:call:accept`: Payload `{ callerId, roomName }`. Accepts incoming friend call.
- `voice:call:decline`: Payload `{ callerId }`. Declines incoming friend call.
- `voice:call:end`: Payload `{ roomName, counterpartId? }`. Ends direct call.

#### Server $\to$ Client
- `battle:match:found`: Dispatched when two competitors match. Transmits room code, battle ID, problem data, and player profiles.
- `battle:timer:tick`: Emits authoritative remaining duration every second.
- `battle:opponent:progress`: Delivers opponent passed test count and typing status.
- `battle:match:ended`: Broadcasts winner ID, Elo rating adjustments ($\Delta R$), and XP bonus.
- `chat:channel:joined`: Confirmation that client has successfully joined the channel room.
- `chat:message:new`: Streams new incoming message to all channel subscribers (includes `clientTempId` for optimistic reconciliation).
- `chat:message:sent`: ACK dispatched to sender with `{ clientTempId, messageId }`.
- `chat:error`: Dispatched on validation or rate limit error with `{ message, clientTempId? }`.
- `chat:message:updated`: Broadcasts message content edit.
- `chat:message:deleted`: Broadcasts message deletion.
- `chat:reaction:updated`: Broadcasts updated reaction map for a message.
- `chat:typing:update`: Broadcasts usernames currently typing in the channel.
- `voice:room:joined`: Confirmation dispatched to joining user with participant list.
- `voice:room:participants`: Broadcasts updated active participant list in voice room.
- `voice:speaking:update`: Broadcasts speaking state changes.
- `voice:state:changed`: Broadcasts mute/deafen state changes.
- `voice:call:incoming`: Direct call alert to recipient.
- `voice:call:accepted`: Call accepted notification to caller.
- `voice:call:declined`: Call declined notification to caller.
- `voice:call:ended`: Call ended notification to participants.
- `presence:update`: Broadcasts user online/offline status changes.

---

## 7. Security, Performance & Environment

### 7.1 Security Measures
- **RBAC Authentication**: Strict role validation (`USER` vs `COMPANY`). Candidate routes and company dashboards enforce role separation.
- **Sandboxed Execution**: User code executed with strict 2.0-second CPU time limits, restricted memory buffers, and disabled system network calls.
- **Input Sanitization**: All endpoint inputs validated with **Zod** schemas.
- **Stripe Webhook Verification**: Cryptographic payload verification prevents credit manipulation.
- **CSRF & Rate Limiting**: Express rate limiting mitigates socket spam and denial-of-service attempts.

### 7.2 Performance Tuning
- **Static Page Generation**: Static problems, rules, pricing, and landing pages prerendered at build time (`38/38 static pages`).
- **Debounced Network Calls**: Monaco input changes and search queries debounced at 200ms–250ms.
- **Zero Polling Realtime**: Reactive WebSocket architecture eliminates client-side HTTP polling loops.
- **Monaco Code Splitting**: Monaco editor chunks loaded dynamically via `@monaco-editor/react`.

---

## 8. Local Development & Deployment Guide

### 8.1 Local Setup

1. **Clone repository and install monorepo dependencies**:
   ```powershell
   git clone https://github.com/your-org/nexus.git
   cd nexus
   npm run install:all
   ```

2. **Initialize SQLite Database & Seed Data**:
   ```powershell
   cd backend
   npm run db:push
   npm run db:seed
   cd ..
   ```

3. **Start Development Servers**:
   ```powershell
   # Terminal 1: Backend Express + Socket.io Server (Port 5000)
   npm run dev:backend

   # Terminal 2: Frontend Next.js Client (Port 3000)
   npm run dev:frontend
   ```

4. Open **`http://localhost:3000`** in your browser.

### 8.2 Pre-seeded Demo Credentials

| Role | Email | Password | Pre-configured Data |
| :--- | :--- | :--- | :--- |
| **Developer (USER)** | `alex@nexus.dev` | `password123` | Diamond rank, 1850 Elo, 34 battles played, 24 wins, 5-day streak |
| **Recruiter (COMPANY)** | `recruiter@finscale.io` | `password123` | FinScale Global, 3 challenge credits, active hiring challenges |

### 8.3 Production Deployment

- **Frontend**: Deploy to **Vercel** (`frontend/` as root directory). Configure `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_API_URL`, and `NEXT_PUBLIC_SOCKET_URL`.
- **Backend**: Deploy to **Render** as a Web Service (`backend/` as root directory). Build command: `npm install && npx prisma generate && tsc`. Start command: `node dist/index.js`.
- **Database**: Point `DATABASE_URL` to a managed PostgreSQL cluster (Supabase, Neon, or Render PostgreSQL).
