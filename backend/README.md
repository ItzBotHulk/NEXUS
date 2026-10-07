# ⚡ NEXUS Backend API (Node.js / Express / Prisma)

The dedicated backend service for the NEXUS Competitive Coding & B2B Hiring Platform. Engineered for persistent deployment on **Render**, **Railway**, or **Fly.io**.

---

## 🚀 Features

- **Express REST API**: Fast, lightweight API with CORS configured for Vercel frontends.
- **Prisma ORM**: Works with SQLite (local development) or PostgreSQL (Render production).
- **Authentication**: JWT-based authentication for candidates and enterprise recruiters.
- **B2B Hiring Engine**: Challenge publishing, rating gates, participant registrations, and candidate evaluation.
- **Code Execution Sandbox Simulation**: Microservice for code test runs and submissions.
- **Leaderboard & Profiles**: Global rankings, XP, and rating leaderboards.

---

## 🛠️ Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the `backend/` folder:
```env
PORT=5000
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-super-secret-jwt-key"
FRONTEND_URL="http://localhost:3000"
```

### 3. Setup Database
```bash
npx prisma db push
npx tsx prisma/seed.ts
```

### 4. Run Development Server
```bash
npm run dev
```
The server starts at `http://localhost:5000`. Test with:
```bash
curl http://localhost:5000/health
```

---

## 🌐 Deploy to Render

This backend includes a pre-configured `render.yaml` blueprint.

1. Push your repository to GitHub.
2. Log in to [Render Dashboard](https://dashboard.render.com).
3. Click **New +** -> **Blueprint**.
4. Connect this repository; Render will automatically detect `backend/render.yaml` and configure:
   - **Service Name**: `nexus-backend`
   - **Runtime**: `Node`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate && npx prisma db push && npm run build`
   - **Start Command**: `npm run start`
5. Once deployed, copy your Render service URL (e.g., `https://nexus-backend.onrender.com`).
6. Set this URL as `NEXT_PUBLIC_API_URL` in your frontend Vercel deployment!

---

## 📡 API Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Server health check |
| `POST` | `/api/auth/register` | Register developer or company account |
| `POST` | `/api/auth/login` | Login and obtain JWT token |
| `GET` | `/api/company/challenges` | List company challenges (`?public=true`) |
| `GET` | `/api/company/challenges/:id` | Get challenge detail & rating requirement |
| `POST` | `/api/company/challenges/:id/register` | Register candidate with rating gate validation |
| `POST` | `/api/company/challenges` | Create and publish hiring challenge |
| `GET` | `/api/problems` | List problems with difficulty & tag filters |
| `GET` | `/api/problems/:slug` | Problem description, starter code & test cases |
| `POST` | `/api/execution/run` | Execute code against public test cases |
| `POST` | `/api/execution/submit` | Submit code solution for scoring & XP |
| `GET` | `/api/leaderboard` | Top 20 rated developers leaderboard |
| `GET` | `/api/user/profile` | Current developer profile & achievements |
