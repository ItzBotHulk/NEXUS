# 🌐 NEXUS Frontend (Next.js 15 / React 19 / Tailwind CSS)

The client-facing web application for NEXUS, designed for seamless one-click deployment on **Vercel**.

---

## 🚀 Features

- **Candidate Coding Arena**: Monaco editor, test case runner, submission grading, dark cyber-neon theme.
- **Rules & Protocol Gate (`/rules`)**: Pre-contest qualification protocols with dual options: *Enter Coding Arena* or *Leave & Disqualify*.
- **Role-Based Portals**:
  - **Developer Portal**: Opportunities Hub, Problem Directory, Battle Arena, Global Leaderboard, Achievements.
  - **Company Portal (`/company/dashboard`)**: Candidate tracking, Challenge Creator, Pricing & Credits (`/company/pricing`), and strict RBAC isolation.
- **Opportunities Hub (`/opportunities`)**: Registered contests, rating tier filters, and direct contest arena links.

---

## 🛠️ Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env.local` file in `frontend/`:
```env
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="nexus_super_secret_jwt_key_32bytes_min_length_12345"

# Points to your local or deployed Render backend:
NEXT_PUBLIC_API_URL="http://localhost:5000"
DATABASE_URL="file:./prisma/dev.db"
```

### 3. Generate Prisma Client
```bash
npx prisma generate
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🚀 Deploy to Vercel

1. Push your repository to GitHub.
2. Go to [Vercel](https://vercel.com) and click **Add New Project**.
3. Select your repository.
4. Set the **Root Directory** to `frontend`.
5. Under **Environment Variables**, add:
   - `NEXT_PUBLIC_API_URL`: Your Render backend URL (e.g., `https://nexus-backend.onrender.com`)
   - `NEXTAUTH_SECRET`: A secure random 32-character string
   - `NEXTAUTH_URL`: Your production Vercel URL (e.g., `https://nexus.vercel.app`)
6. Click **Deploy**!
