# ⚔️ CodeQuest - Competitive Coding & B2B Talent Hiring Platform

CodeQuest is an elite competitive coding and B2B tech talent evaluation platform built for high-stakes 1v1 developer duels, real-time collaboration communities, LiveKit audio hubs, algorithmic contest scoring, and verified recruiting pipelines with anti-cheat Sentinel heuristics.

```
NEXUS/
├── frontend/     👉 Next.js 15 App Router, React 19, Monaco Editor, Tailwind (Vercel)
├── backend/      👉 Express, TypeScript, Prisma ORM, Socket.io Realtime (Render)
├── prisma/       👉 SQLite/PostgreSQL schema & seed files
└── package.json  👉 Root monorepo workspace coordinator
```

---

## 🏗️ Architecture & Core Components

```
                +-----------------------------------------+
                |           Next.js 15 Frontend           |
                |   (Vercel App Router, React 19, Monaco)  |
                +--------------------+--------------------+
                                     |
              +----------------------+----------------------+
              |                                             |
              v                                             v
     HTTP / REST API (NextAuth)               WebSocket / Socket.io
              |                               (Render Express Server)
              v                                             |
+---------------------------+               +---------------+---------------+
|    Database (Prisma ORM)  |               |  Real-Time Subsystems         |
|  - Users & Profiles       |               |  - 1v1 Matchmaking Queue      |
|  - Battles & RatingHistory|               |  - Server-Authoritative Timer |
|  - Communities & Channels |               |  - Group Chat & Typing Stream |
|  - Messages & Reactions   |               |  - Online Presence Tracking   |
|  - Company Contests       |               |  - Voice Room Signaling       |
+---------------------------+               +---------------+---------------+
              |                                             |
              v                                             v
+---------------------------+               +-------------------------------+
|  Code Execution Sandbox   |               |  LiveKit WebRTC Voice Server  |
|  - Runner Adapter         |               |  - Community Voice Rooms      |
|  - Local Isolated VM      |               |  - 1v1 Audio Duels            |
|  - Piston API             |               |  - Friend Direct Calls        |
|  - Judge0 Cloud           |               +-------------------------------+
+---------------------------+
              |
              v
+---------------------------+
|  Stripe Billing Engine    |
|  - Checkout Sessions      |
|  - Webhook Idempotency    |
|  - Challenge Credits      |
+---------------------------+
```

---

## ⚡ 11-Phase Implementation Matrix (Completed)

| Phase | Milestone | Scope & Deliverables | Status |
| :--- | :--- | :--- | :--- |
| **Phase 1** | **Wire Real Data** | Dynamic `/problems`, `/problems/[id]` by slug, `/leaderboard`, `/dashboard`, `/profile`, Company Profile editing modal, Global Search, Notifications dropdown. | ✅ Completed |
| **Phase 2** | **Code Execution** | Swappable runner adapter (`runner.ts`), multi-language support (JS, Python, C++, Java, Go), execution timeout & memory bounds, hidden test evaluation, XP & streak updates. | ✅ Completed |
| **Phase 3** | **Contest Scoring** | Contest context (`?contest=id`), registration validation, deadline cutoff, score persistence in `ChallengeParticipant`, live 10s scoreboard polling. | ✅ Completed |
| **Phase 4** | **Realtime Infrastructure** | Socket.io server mounted on Express, JWT handshake auth, rooms & namespaces, presence tracking, reconnect handling, Zod payload validation. | ✅ Completed |
| **Phase 5** | **1v1 Battle Arena** | Matchmaking queue ($\pm 350$ Elo window), private duel codes, real-time opponent test telemetry, server-authoritative Elo settlement, victory/defeat modal, forfeit handler. | ✅ Completed |
| **Phase 6** | **Communities & Group Chat** | Server creation, channel CRUD (TEXT & VOICE), real-time cursor-paginated messages, Markdown code blocks with syntax highlighting, @mentions, emoji reactions, typing indicators, moderation (kick/promote/mute), and direct messages. | ✅ Completed |
| **Phase 7** | **Voice Calling (LiveKit)** | LiveKit token endpoint (`/api/voice/token`), community voice channel hubs, mute/deafen controls, speaking ring indicators, incoming friend call alerts with accept/decline. | ✅ Completed |
| **Phase 8** | **Social & Gamification** | Friends management (request, accept, decline, remove), online presence dots, event-driven achievement engine (`FIRST_BLOOD`, `ALGO_APPRENTICE`, `BATTLE_CHAMPION`, `STREAK_7`, `PAIR_PRO`), animated cyber-neon toast celebrations. | ✅ Completed |
| **Phase 9** | **Anti-Cheat Sentinel** | Client-side tab-switch / blur tracking, large-paste detection in Monaco, devtools heuristics, code token normalization, peer submission plagiarism analyzer, recruiter candidate audit panel. | ✅ Completed |
| **Phase 10** | **Billing & Checkout** | Stripe Checkout integration on `/company/pricing` ($149 Single Sprint, $499 Pro Hackathon), signature-verified webhook handler, credit balance increments, billing success & cancel flows. | ✅ Completed |
| **Phase 11** | **Production Hardening** | Zod environment validation, security headers, CORS lockdown, API rate limiting, `/health` liveness & `/ready` readiness probes, Render keep-alive strategy, global error boundaries. | ✅ Completed |

---

## 🚀 Quick Start (Local Setup)

### 1. Prerequisites
- Node.js 18+ or 20+
- npm or pnpm

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Initialize Database & Seed Starter Data
```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

### 4. Run Both Services Simultaneously
```bash
# Terminal 1: Real-time Socket.io & REST Backend (Port 5000)
npm run dev:backend

# Terminal 2: Next.js Frontend Web Client (Port 3000)
npm run dev:frontend
```

Now open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your_32_byte_jwt_secret_key_here
CLIENT_ORIGIN=http://localhost:3000
DATABASE_URL="file:./dev.db"

# Code Execution Sandbox
RUNNER_PROVIDER=LOCAL
PISTON_URL="https://emkc.org/api/v2/piston"
JUDGE0_URL="https://judge0-ce.p.rapidapi.com"
JUDGE0_API_KEY=""

# LiveKit Voice Calling
LIVEKIT_URL="wss://nexus-dev.livekit.cloud"
LIVEKIT_API_KEY="devkey"
LIVEKIT_API_SECRET="your_livekit_secret_key"

# Stripe Payments
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""

# Render Free-Tier Keep-Alive
KEEP_ALIVE=false
SELF_URL="https://nexus-backend.onrender.com"
```

### Frontend (`frontend/.env.local`)
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_32_byte_jwt_secret_key_here
DATABASE_URL="file:./dev.db"

NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000

# LiveKit & Stripe Public Keys
NEXT_PUBLIC_LIVEKIT_URL="wss://nexus-dev.livekit.cloud"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=""
```

---

## 🚢 Production Deployment Guide

### A. Deploy Backend on Render (Express + Socket.io)
1. Create a new **Web Service** on [Render](https://render.com).
2. Connect your Git repository.
3. Configure the build & start settings:
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npx prisma generate && tsc`
   - **Start Command**: `node dist/index.js`
4. Add Environment Variables:
   - `PORT`: `5000` (or leave default assigned by Render)
   - `NODE_ENV`: `production`
   - `JWT_SECRET`: `[Your 32-character Secret]`
   - `CLIENT_ORIGIN`: `https://your-nexus-frontend.vercel.app`
   - `DATABASE_URL`: Your PostgreSQL / SQLite connection string
   - `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
   - `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
   - `KEEP_ALIVE`: `true`
   - `SELF_URL`: `https://your-backend-subdomain.onrender.com`

> **Note on Render Free Tier Cold Starts**: Render's free tier spins down instances after 15 minutes of inactivity. When `KEEP_ALIVE=true` and `SELF_URL` are configured, the backend automatically issues a keep-alive ping to `/health` every 14 minutes, preventing cold-start latency during live competitive battles.

### B. Deploy Frontend on Vercel (Next.js 15 App Router)
1. Import your Git repository on [Vercel](https://vercel.com).
2. Set **Root Directory** to `frontend`.
3. Add Environment Variables:
   - `NEXTAUTH_URL`: `https://your-domain.vercel.app`
   - `NEXTAUTH_SECRET`: `[Your 32-character Secret]`
   - `DATABASE_URL`: `[Production PostgreSQL Database URL]`
   - `NEXT_PUBLIC_API_URL`: `https://your-backend-subdomain.onrender.com`
   - `NEXT_PUBLIC_SOCKET_URL`: `https://your-backend-subdomain.onrender.com`
   - `NEXT_PUBLIC_LIVEKIT_URL`: `wss://your-livekit-server`
4. Click **Deploy**.

---

## 🧪 Local Test Checklist

- [x] **Dual Authentication**: Login with developer credentials (`alex@nexus.dev` / `password123`) or recruiter credentials (`recruiter@acme.com`).
- [x] **Problem Studio**: Navigate to `/problems`, open any problem, switch languages (JS, Python, C++, Java, Go), click "Run" (sample test verification) and "Submit" (hidden test evaluation).
- [x] **1v1 Battle Arena**: Open `/battle`, queue for matchmaking or join via private code, observe real-time opponent test telemetry, submit first, and verify Elo update on victory modal.
- [x] **Communities & Chat**: Navigate to `/communities`, switch channels (`#general`, `#announcements`), send formatted code blocks, add emoji reactions, and test typing indicators.
- [x] **LiveKit Audio Hub**: Join a voice channel (`🔊 Arena Lounge`), test mic mute/unmute and deafen controls, inspect speaking indicator rings.
- [x] **Friends Network**: Navigate to `/friends`, send a friend request to a peer, accept/decline incoming requests, and trigger 1v1 duels.
- [x] **Achievement Toasts**: Unlock achievements on first solve or battle win; observe celebratory cyber-neon toast notifications.
- [x] **Anti-Cheat Sentinel**: Open problem with `?contest=id`, trigger tab switches and paste events, submit solution, inspect candidate audit report on `/company/dashboard`.
- [x] **Stripe Billing**: Open `/company/pricing`, click "Host Sprint Challenge", observe simulated/live checkout redirect, return to `/company/billing/success`, and verify updated challenge credit balance.
- [x] **Health & Readiness**: Inspect `GET http://localhost:5000/health` and `GET http://localhost:5000/ready`.
