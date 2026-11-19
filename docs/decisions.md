# NEXUS Architecture & Product Decisions

**Approved Date:** November 13, 2026  
**Status:** Approved (All Defaults Confirmed & Locked)

---

## A. Audience & Brand
1. **Audience & Priority:** Developers first (college students & working software engineers preparing for technical interviews and competing in DSA duels). Company hiring challenges are secondary until developer liquidity is established.
2. **Design References:**
   - **Emulate:** Linear, Discord, Raycast, Vercel (deep layered dark surfaces, crisp 1px borders, high-density telemetry, keyboard-first workflow).
   - **Avoid:** Generic neon AI SaaS templates (excessive blur/purple glow washes) and cold, unstyled forum tables.
3. **Brand Accent & Logo:** **Electric Cyan (`#00C8E5`)** with dark button text (`#0A0D12` $\to$ 9.87:1 AAA contrast). Green (`#22C55E`) is reserved strictly for pass/online status. Logo mark: stylized geometric nexus bracket (`NX`).
4. **Theme Support:** **Dark theme only** for launch to ensure high-contrast IDE ergonomics and Discord consistency.
5. **Tone of Copy:** **Neutral-technical with a competitive edge** (sentence-case, direct action labels like "Run tests", "Queue for match", no corporate marketing fluff).

---

## B. Scope & Priorities
6. **Launch Priority:** **Problem Studio + 1v1 Battle Arena + Core Text/Voice Community**. Company hiring pipeline is secondary.
7. **Milestone & Delivery:** **Production-grade MVP** (zero mock fallbacks, unified single-source database, secure isolated execution, authoritative realtime battles, and live Stripe testing; target launch in 2 weeks).
8. **Scope Trimming:**
   - **Postpone:** Spectator mode and complex emoji reactions.
   - **Keep:** Command palette (`Ctrl+K`), direct messages, daily streaks, and core achievement badges.
9. **Form Factor:** **Desktop-first** (Monaco IDE split pane, code execution, and 1v1 duels demand desktop screens), paired with a responsive mobile shell for browsing problems, chat, and rankings.

---

## C. Business Rules
10. **Rating & Matchmaking Rules:**
    - **Starting Rating:** `1000` (All new users begin in the lowest tier: Bronze).
    - **Tiers & Thresholds:**
      - **Bronze:** `0 – 1,199` Elo (Base tier, starting point)
      - **Silver:** `1,200 – 1,449` Elo
      - **Gold:** `1,450 – 1,649` Elo
      - **Platinum:** `1,650 – 1,849` Elo
      - **Diamond:** `1,850 – 2,199` Elo
      - **Apex:** `2,200+` Elo
    - **Elo K-Factor:** `32`.
    - **Matchmaking Rating Window:** `±350` Elo, expanding every 10 seconds in queue.
    - **Rating Mutation Guard:** Solving practice problems awards XP only, NEVER rating. Rating is strictly updated via competitive 1v1 battles and proctored contests.
11. **XP, Streaks & Achievements:**
    - **Solve XP:** Easy = 25 XP, Medium = 50 XP, Hard = 100 XP.
    - **Battle XP:** Win = +150 XP, Loss = +25 XP participation.
    - **Streak Rule:** +1 day for at least 1 problem solve or battle duel within a 24-hour UTC window.
    - **Achievements:** 5 initial core badges (*First Blood*, *Algo Apprentice*, *Battle Champion*, *7-Day Streak*, *Pair Pro*).
12. **Recruiter Monetization:**
    - **Signup Credits:** 3 free company challenge creation credits upon company verification.
    - **Credit Packs:**
      - **Single Sprint:** $149 for 1 challenge credit.
      - **Pro Hackathon:** $499 for 5 challenge credits + pipeline analytics.
      - **Enterprise Talent Arena:** $1,299 for 15 challenge credits + dedicated proctoring.
    - **Provider & Currency:** Stripe (Checkout Sessions + Webhooks with raw signature verification & idempotency) in USD ($).
13. **Contest Proctoring Rules:** Strict isolation in proctored company contests (voice, chat, code sharing, and spectating disabled both UI and server-side; anti-cheat sentinel active). Practice and 1v1 battles allow open voice, chat, and snippet sharing.

---

## D. Realtime, Voice & Execution
14. **Voice Infrastructure:** LiveKit Cloud (free tier: 10,000 participant minutes/month, 50–100 CCU launch target).
15. **Code Execution Sandbox:** Piston API (EMKC) for multi-language execution in dev/staging with Judge0 CE / Docker runner fallback. Local `node:vm` is restricted strictly to offline test mocks and blocked in production. Fix the catch-block return bug.
16. **Hosting Infrastructure:** Render Starter tier for backend Express/Socket.io ($7/mo to avoid sleep cold-starts) + Vercel Hobby ($0) for Next.js frontend + Neon Serverless Postgres ($0 free tier). Target budget: ~$7–$15/mo.
17. **Socket.io Scaling & Architecture:** Express backend owns database mutations and realtime authority. Next.js calls Express or connects to the unified database. Single-instance in-memory Socket.io adapter for launch, pluggable to Upstash Redis via `REDIS_URL`.

---

## E. Community & Safety
18. **Community Creation:** Verified registered users can create up to 3 communities; everyone automatically joins the default *"NEXUS Official"* community upon registration.
19. **Moderation Controls:** Message rate limits (anti-spam throttling), message deletion and member kick for community admins, and user reporting API.
20. **Restrictions & Legal:** 13+ standard developer audience with `/rules` and `/privacy` compliance pages.

---

## F. Single Source of Truth
21. **Business Rules File:** [frontend/src/config/businessRules.ts](file:///d:/NEXUS/NEXUS/frontend/src/config/businessRules.ts) (mirrored to backend) is the sole authority for all constants, tiers, and XP calculations.
