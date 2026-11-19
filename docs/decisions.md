# CodeQuest Architecture Decisions Log

> **Context:** Master Prompt Execution for CodeQuest Platform  
> **Rule:** All operational defaults, business assumptions, and architectural choices are recorded here.

---

## Phase 0: Audit & Rebranding Decisions
1. **Rebranding Strategy:**
   - User-facing brand: Strictly **CodeQuest**.
   - Database / Environment variables: `NEXTAUTH_SECRET`, `JWT_SECRET`, database file paths, and local git paths retain backwards compatibility to prevent data reset or runtime breakages.
   - Community Name: Seeded `NEXUS Official` community updated to `CodeQuest Official` (`codequest-official`).
   - Default Bio: "Competitive Coder on CodeQuest."
2. **Seed Entity Realignment:**
   - Separated companies in seed: `FinScale Global` (`recruiter@finscale.io`) and `Acme Cloud Technologies` (`recruiter@acmecloud.io`) so that each challenge maps to its actual corporate parent.

## Phase 1: Identity, Profile & Settings Decisions
1. **Public User Projection:**
   - Standard payload: `{ id, username, displayName, avatarUrl, rating, tier, badges, role }`.
   - Display logic: `displayName || username`.
   - Invalidation: Server publishes `user:updated` socket event on profile mutation; client cache invalidates and NextAuth session updates.
2. **Avatar Storage Fallback:**
   - In local dev environment: Local disk storage under `public/uploads/avatars/` with image optimization and EXIF stripping fallback. Default fallback: SVG initials avatar on deterministic color tile.
3. **Settings Persistence:**
   - Dedicated `UserSettings` relation on `User` storing privacy, notifications, appearance, editor, communities, and duel preferences.

## Phase 2: Communities Redesign & Focus Mode
1. **Vocabulary Shift:**
   - No `#` channels or Discord server rails.
   - Hierarchy: `Community` -> `Discussions` (threads), `Rooms` (real-time chat), `Study Rooms` (LiveKit voice).
2. **Focus Mode Trigger:**
   - Entering `/problems/*`, `/study-plans/*/learn/*`, `/contests/*/play`, or `/battle/room/*` triggers focus mode:
     - Prompts user if active in voice: "Starting practice will disconnect you from the study room. Continue?"
     - Leaves LiveKit voice room and community socket rooms.
     - Presence set to "Practicing", "In contest", or "In battle".
     - Header provides explicit "Back to Community" CTA.

## Phase 3: Contests & Hiring Architecture
1. **Contest Unification:**
   - Contests unify Weekly Rated, Company-sponsored, Campus, and Community hackathons under `/contests`.
   - `/jobs` and `/opportunities` permanently redirect (`308`) to `/contests`.
   - Jobs are represented as reward chips (`Interview Opportunity`, `Direct Recruiter Referrals`), removing raw salary/job-board cards from the student view.
2. **"Get Scouted" Setting:**
   - Opt-in toggle housed inside `Settings > Privacy` (default `false`). Only users with `getScouted: true` appear on recruiter talent discovery leaderboards.

## Phase 4: Company Workspace Standardization
1. **Credits Single Source of Truth:**
   - Unified API endpoint `GET /api/company/profile` returning verified `challengeCredits` from database. Recruiter layout consumes this hook, eliminating discrepancies.
2. **Company Problem Bank & Developer Leaderboard:**
   - Route `/company/problems` allows recruiters to preview problems and assign them to hosted challenges without seeing hidden test cases.
   - Route `/company/candidates` provides talent search with rating, language, and university filters, previewing candidate profile drawers with privacy filters applied.

## Phase 5: Private Duel Rooms Configuration Defaults
1. **Friendly Match Parameters:**
   - Elo rating changes: Disabled for friendly duels (`isFriendly: true`) to prevent rating manipulation.
   - Default time limit: 30 minutes (options: 30, 45, 60 min).
   - Problem count: 3 problems (Easy, Medium, Medium/Hard).
   - Exclude solved problems: Enabled by default.
   - State Machine: `CREATED` -> `WAITING` -> `READY` -> `COUNTDOWN` -> `ACTIVE` -> `FINISHED` (with `FORFEITED`, `CANCELLED`).
   - Scoring Formula: Base points (100 for Easy, 250 for Medium, 500 for Hard) + time bonus - 25 points per failed attempt before accepted.
