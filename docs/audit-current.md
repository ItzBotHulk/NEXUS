# CodeQuest System Audit & Root-Cause Analysis

> **Audit Date:** 2026-11-20  
> **Status:** Current State Baseline for All Master Prompt Modules  

---

## 1. Feature-by-Feature State Matrix

| Feature / Screen | Route / File Path | Current Status | Findings & Notes |
| :--- | :--- | :--- | :--- |
| **Authentication & Sessions** | `/login`, `/register`, `frontend/src/lib/auth.ts`, `backend/src/routes/auth.routes.ts` | **WORKS** | NextAuth JWT with credentials provider. Admin role elevated for `alex@nexus.dev`. |
| **Identity & Public User Projection** | `User` & `Profile` models in `backend/prisma/schema.prisma` | **BROKEN / INCOMPLETE** | Missing unified projection; chat/voice snapshots only `username`; `displayName` and privacy flags not in schema. |
| **Profile Page** | `frontend/src/app/(app)/profile/page.tsx`, `frontend/src/app/u/[username]/page.tsx` | **PARTIAL** | Basic view exists; missing avatar upload/crop/resize, custom links, and granular privacy controls. |
| **Settings Dashboard** | `frontend/src/app/(app)/settings/page.tsx` | **PARTIAL** | Limited settings tab; missing granular sub-nav (Privacy, Notifications, Accessibility, Editor, Communities, Battles, Security, Data export/deletion). |
| **Communities Layout** | `frontend/src/app/(communities)/communities` | **NEEDS REDESIGN** | Still Discord-clone layout (server rails, `#` channel prefixes, dual sidebar, always-open member list). Must transform to CodeQuest hub. |
| **Community Chat Names** | `MessageItem.tsx`, `community.routes.ts`, `socket.ts` | **BROKEN** | Chat displays `username` only; missing `displayName`; optimistic messages use session stale snapshot; no socket invalidation on profile change. |
| **Voice Participant Names** | `backend/src/routes/voice.routes.ts`, `backend/src/realtime/socket.ts` | **BROKEN** | LiveKit token passes `user.username` instead of `displayName`; socket only broadcasts to voice room peers instead of community viewers. |
| **Focus Mode** | `frontend/src/components/...` | **MISSING** | No auto-disconnect of voice/chat when entering Problem Studio, Contest, or Duel arena. |
| **Contests Hub (Merge Jobs)** | `/opportunities`, `/jobs`, `/contests` | **NEEDS MIGRATION** | `/opportunities` still has separate legacy jobs tab; needs unified `/contests` hub with rewards (interview opportunities, prizes, certificates). |
| **Company Dashboard** | `frontend/src/app/company/dashboard/page.tsx` | **BROKEN LAYOUT** | Renders both `RecruiterAppLayout` AND `DashboardSidebar` (duplicate top bar, blank left column); credits discrepancy (12 in layout vs 1 in page). |
| **Company Problem Bank** | `frontend/src/app/company/challenges` | **MISSING / BROKEN** | No Problem Bank tab/page; navigation lacks route; 404 on problem statements. |
| **Developer Leaderboard (Recruiter)**| `frontend/src/app/company/candidates` | **MISSING / BROKEN** | Link points to `/company/candidates` which does not exist (404); no "Get scouted" privacy filter. |
| **Private Duel Rooms** | `frontend/src/app/(app)/battle`, `backend/src/realtime/socket.ts` | **PARTIAL** | Basic 1v1 matchmaking exists, but private friend duel rooms with lobby, 3-problem set, countdown, and anti-cheat signals are missing. |
| **Study Plans** | `/study-plans`, `/admin/study-plans` | **PHASE 2 READY** | Admin engine, schema, and sample roadmap seeded and verified (26/26 tests passed). Student browse/learn views to be connected. |

---

## 2. Root Cause Analysis for Reported Bugs

### Bug 1: Stale & Mismatched Chat Names
- **Root Cause:**
  1. `backend/src/routes/community.routes.ts` queries `User` selecting only `{ id, username, image }` without `displayName` or `Profile`.
  2. `MessageItem.tsx` and `ChatMessage` interface define `user: { username: string }`, displaying `@username` directly with no fallback to `displayName`.
  3. No normalized user client-side cache: names are snapshotted on message arrival.
  4. NextAuth session token retains initial login state and never broadcasts `"user:updated"` when display names are edited in settings.

### Bug 2: Voice Participant Names & Visibility
- **Root Cause:**
  1. In `backend/src/routes/voice.routes.ts:103`, token generation calls `generateLiveKitToken(user.id, user.username, roomName)` passing the raw username instead of `displayName`.
  2. In `backend/src/realtime/socket.ts:625`, `voice:room:participants` is emitted **only** to `io.to('voice:' + roomName)`. Users browsing the community outside the voice room never receive updates on who is currently talking or inside the study room.
  3. Avatar metadata and speaking telemetry do not propagate to the community overview cards.

### Bug 3: Company "Problem Statements" Tab Broken / Missing
- **Root Cause:**
  1. `RecruiterAppLayout.tsx` and `navigation.ts` lacked a dedicated route for Problem Bank (`/company/problems`).
  2. The company workspace has no API endpoint for recruiters to browse company-permitted problem statements without exposing hidden judge testcases.

### Bug 4: Developer Leaderboard Broken / 404
- **Root Cause:**
  1. The link in recruiter navigation (`/company/candidates`) lacked an underlying page implementation.
  2. No server-side filter existed to filter candidates by the `getScouted` opt-in flag in their user privacy settings.

### Bug 5: Recruiter Layout Glitches & Credits Discrepancy
- **Root Cause:**
  1. `frontend/src/app/company/dashboard/page.tsx` explicitly imported and rendered `DashboardSidebar` and `DashboardHeader` *inside* `RecruiterAppLayout`, producing duplicate nested topbars and an empty layout rail.
  2. Credits were hardcoded as `(session?.user as any)?.company?.challengeCredits ?? 12` in `RecruiterAppLayout.tsx`, while the database and dashboard page read `company.challengeCredits` (which was 1), causing a jarring 12 vs 1 discrepancy.

---

## 3. Seed Inconsistency Analysis
- **FinScale Global vs Acme Cloud:**
  - `backend/prisma/seed.ts:286` creates `Acme Cloud Infrastructure Elite Diamond Track` under `companyId: recruiterUser.company.id`, where `recruiterUser` is tied to `FinScale Global`.
  - **Resolution:** Create two distinct verified companies in seed:
    1. **FinScale Global** (`finscale-global`): Fintech infrastructure challenges.
    2. **Acme Cloud Technologies** (`acme-cloud`): Cloud architecture and distributed systems challenges.
