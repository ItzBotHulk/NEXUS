# NEXUS — Code. Compete. Connect.

> **NEXUS** is a production-grade, real-time social competitive coding platform combining the best concepts from **LeetCode** (problem library, test execution, rankings), **Scribbl.io** (real-time lobbies, party mechanics, timers), **Discord** (servers, channels, voice rooms), **VS Code** (Monaco editor experience), and **Excalidraw** (collaborative whiteboard algorithm explanation).

---

## 🚀 Key Features

### ⚔️ 1. Competitive Battle Arenas
- **Game Modes**: Support for 1v1 duels, 2–4 player party rooms, private room codes, and public matchmaking.
- **Real-Time Lobby Controls**: Player readiness status, difficulty customization (Easy, Medium, Hard), topic selection, custom timers, and host kick controls.
- **Anti-Cheat Design**: Opponent code remains hidden during competitive rounds while test case pass counters and live rankings update dynamically.

### 🤝 2. Pair Programming Studio & Code Runner
- **Monaco Code Editor**: Professional VS Code experience supporting **JavaScript, Python, C++, Java, and Go**.
- **Sandboxed Execution API**: `/api/execution/run` and `/api/execution/submit` endpoints evaluating code against standard and hidden test cases, returning stdout, execution time (ms), memory usage, and runtime percentiles.
- **Collaborative Sync**: Yjs CRDT-based editor synchronization and WebRTC audio voice room integration.

### 🎨 3. Code & Draw Mode
- **Excalidraw Whiteboard**: Draw diagrams, data structures, and algorithm flows live to explain concepts or guess solutions collaboratively.

### 💬 4. Discord-Inspired Communities
- **Servers & Hubs**: Join or create NEXUS Communities.
- **Text Channels**: `#general`, `#algorithms`, `#coding-help`, `#interview-prep`.
- **Voice Rooms**: Real-time WebRTC audio voice rooms per community.

### 🏆 5. NEXUS Ranking & Gamification
- **ELO/MMR Rating System**: Ascend competitive ranks from **Bronze → Silver → Gold → Platinum → Diamond → Master → Grandmaster → NEXUS Elite**.
- **XP & Badges**: Earn XP for solving problems, winning 1v1 battles, daily activity streaks, and unlocking achievements (*First Blood*, *7-Day Streak*, *Battle Champion*, *Pair Pro*).
- **Leaderboards**: Global, weekly, monthly, and friends leaderboards.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router) + TypeScript
- **Styling**: Tailwind CSS + Custom CSS Variables + Lucide Icons + Framer Motion (Electric Purple `#8B5CF6`, Electric Blue `#3B82F6`, Dark background `#080A0F`)
- **Database & ORM**: SQLite (Local Dev) / PostgreSQL (Production) + [Prisma ORM](https://www.prisma.io/) (20 core models)
- **Code Editor**: `@monaco-editor/react` (VS Code engine)
- **Authentication**: Auth.js / NextAuth (JWT Strategy + Credentials Provider)
- **State Management & Validation**: Zustand + Zod

---

## 📁 Project Structure

```
NEXUS/
├── prisma/
│   ├── schema.prisma        # Complete 20-model database schema
│   └── seed.ts              # Seeding script for starter problems & achievements
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/       # Login page
│   │   │   └── register/    # Registration page
│   │   ├── (dashboard)/
│   │   │   ├── battle/      # Battle Arena Lobby
│   │   │   ├── communities/ # Discord-style channels & voice hubs
│   │   │   ├── dashboard/   # Main Developer Dashboard
│   │   │   ├── leaderboard/ # Global ELO Leaderboard
│   │   │   ├── problems/    # Problem Library & Problem Studio ([slug])
│   │   │   └── profile/     # User Profile & Solved Breakdown
│   │   ├── api/
│   │   │   ├── auth/        # NextAuth & registration endpoints
│   │   │   ├── execution/   # Sandboxed code execution (run & submit)
│   │   │   ├── leaderboard/ # Leaderboard data endpoint
│   │   │   ├── problems/    # Problems API endpoints
│   │   │   └── user/        # User profile endpoint
│   │   ├── globals.css      # Dark theme, glassmorphism, glow utilities
│   │   ├── layout.tsx       # Root layout with AuthProvider wrapper
│   │   └── page.tsx         # Marketing Landing Page
│   ├── components/
│   │   ├── dashboard/       # Sidebar, Header, StatCards
│   │   ├── editor/          # MonacoEditor, ProblemStatement, ConsolePanel
│   │   ├── landing/         # Navbar, HeroSection, BattlePreview, FeatureGrid, Footer
│   │   └── providers/       # AuthProvider client wrapper
│   └── lib/
│       ├── auth.ts          # NextAuth configuration
│       ├── prisma.ts        # Singleton Prisma client instance
│       └── utils.ts         # Utility helpers & badge color formatters
├── .env.example             # Environment variables template
├── package.json             # App dependencies & scripts
├── tailwind.config.ts       # NEXUS design tokens & glow effects
└── tsconfig.json            # TypeScript configuration
```

---

## ⚡ Quick Start

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="nexus_super_secret_jwt_key_32bytes_min_length_12345"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Sync Database Schema & Seed Data
```bash
npx prisma db push
npm run db:seed
```

### 4. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser:
- **Landing Page**: `http://localhost:3000/`
- **Login**: `http://localhost:3000/login`
- **Register**: `http://localhost:3000/register`
- **Dashboard**: `http://localhost:3000/dashboard`
- **Problem Library**: `http://localhost:3000/problems`
- **Problem Studio**: `http://localhost:3000/problems/two-sum`
- **Battle Lobby**: `http://localhost:3000/battle`
- **Communities**: `http://localhost:3000/communities`
- **User Profile**: `http://localhost:3000/profile`
- **Leaderboard**: `http://localhost:3000/leaderboard`

### 5. Build for Production
```bash
npm run build
npm run start
```

---

## 📜 License
Licensed under the [MIT License](LICENSE).
