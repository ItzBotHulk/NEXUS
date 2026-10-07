# ⚔️ NEXUS - Competitive Coding & B2B Talent Hiring Platform

Welcome to the **NEXUS** monorepo. The project is divided into two dedicated folders:

```text
NEXUS/
├── frontend/     👉 Next.js 15 Client Web App (Deploy on VERCEL)
├── backend/      👉 Express + Prisma REST API (Deploy on RENDER)
├── package.json  👉 Root monorepo scripts for running both simultaneously
└── README.md
```

---

## 📁 Architecture Overview

### 1. `frontend/` (Vercel)
- **Framework**: Next.js 15 (App Router), React 19, Tailwind CSS, Monaco Editor, Framer Motion.
- **Portals**:
  - **Developer Arena**: Rules & Protocols gate (`/rules`), coding workspace with execution panel, opportunities hub (`/opportunities`), and leaderboard.
  - **Company Portal**: Recruiter challenge creator, candidate pipeline, and pay chart (`/company/pricing`).
- **Deployment Target**: [Vercel](https://vercel.com) (set root directory to `frontend`).

### 2. `backend/` (Render)
- **Framework**: Express.js, TypeScript, Prisma ORM, CORS, Zod, JWT.
- **Microservices**:
  - Candidate registration & JWT authentication
  - Company challenge creator & rating-gated candidate registration
  - Code execution runner and submission sandbox simulation
  - Problems library & Top 20 Global Leaderboards
- **Deployment Target**: [Render](https://render.com) (preconfigured with `backend/render.yaml`).

---

## 🏃 Quick Start (Local Development)

### 1. Install All Dependencies
From the repository root:
```bash
npm run install:all
```

### 2. Start Both Services

**Terminal 1 — Backend (Port 5000):**
```bash
npm run dev:backend
```

**Terminal 2 — Frontend (Port 3000):**
```bash
npm run dev:frontend
```

Now open [http://localhost:3000](http://localhost:3000) to access NEXUS!

---

## 🚢 Production Deployment Guide

### Deploying the Backend on Render
1. Connect your repository to Render.
2. Select **Blueprint** and pick `backend/render.yaml`.
3. Render will deploy the Express API service at `https://nexus-backend.onrender.com`.

### Deploying the Frontend on Vercel
1. Import your repository into Vercel.
2. Set the **Root Directory** to `frontend`.
3. Add the environment variable:
   ```env
   NEXT_PUBLIC_API_URL=https://your-backend-service.onrender.com
   ```
4. Click **Deploy**.
