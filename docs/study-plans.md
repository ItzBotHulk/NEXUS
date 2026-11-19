# CodeQuest Study Plans & Curriculum Architecture

> **Guide for Administrators and Content Creators**  
> **Schema Version:** `1.0.0`  
> **Endpoint:** `POST /api/admin/study-plans/import`

---

## 1. Overview

The CodeQuest Study Plans engine allows administrators to publish structured, step-by-step algorithmic roadmaps. Every item in a roadmap is verified against the native problem bank, external safe link rules, and community hubs.

### Four-Pillar Integration
- **Practice:** Solves real problems inside Monaco Problem Studio; auto-advances step upon verified `ACCEPTED` judge verdict.
- **Community:** Each roadmap links to an official community channel for text questions and a voice study room.
- **Compete:** Stage checkpoints require winning 1v1 duels against peers on stage tags.
- **Hire:** Completing a verified roadmap awards an official completion badge on the student's public profile.

---

## 2. JSON Import Schema

Roadmap files can be imported via the Admin UI at `/admin/study-plans` or programmatically via API.

### Root Object (`StudyPlan`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `title` | `string` | **Yes** | Display title (3 to 120 chars). |
| `slug` | `string` | **Yes** | URL-safe slug matching `^[a-z0-9-]+$`. |
| `shortDesc` | `string` | **Yes** | Concise summary of the roadmap goal (10 to 400 chars). |
| `goal` | `enum` | **Yes** | One of `PLACEMENT_PREP`, `DSA_CORE`, `COMPETITIVE_PROGRAMMING`, `SYSTEM_DESIGN`. |
| `level` | `enum` | **Yes** | One of `BEGINNER`, `INTERMEDIATE`, `ADVANCED`. |
| `estimatedHours` | `number` | **Yes** | Total estimated completion time in hours (1 to 500). |
| `coverIcon` | `string` | No | Lucide icon name (e.g. `BookOpen`, `Layers`, `Cpu`, `Binary`). |
| `tags` | `string[]` | **Yes** | Array of search tags (min 1). |
| `stages` | `Stage[]` | **Yes** | Ordered array of stages (min 1). |

### Stage Object (`PlanStage`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `title` | `string` | **Yes** | Module/Stage title (3 to 120 chars). |
| `description` | `string` | No | Stage goal summary. |
| `items` | `Item[]` | **Yes** | Ordered array of learning items (min 1). |

### Item Object (`PlanItem`)

| Field | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `stableId` | `UUID` | No | Stable ID preserved across roadmap versions (auto-generated if omitted). |
| `type` | `enum` | **Yes** | `READING`, `PROBLEM`, `QUIZ`, `TASK`, `CHECKPOINT`, `VIDEO_LINK`, `ARTICLE_LINK`. |
| `title` | `string` | **Yes** | Step title (3 to 140 chars). |
| `estimatedMins` | `number` | **Yes** | Estimated completion time in minutes (1 to 300). |
| `problemSlug` | `string` | **Conditional** | Required if `type === "PROBLEM"`. Must match an existing slug in `Problem` database table. |
| `url` | `string` | **Conditional** | Required if `type === "VIDEO_LINK"` or `type === "ARTICLE_LINK"`. Must be valid HTTP(S) URL. |
| `contentJson` | `string` | No | Markdown content for `READING`, or stringified JSON payload for `QUIZ` / `TASK`. |
| `checkpointRule` | `string` | No | Required if `type === "CHECKPOINT"`. Example: `WIN_DUEL_TAG:Arrays`. |

---

## 3. Copyable JSON Template

```json
{
  "$schema": "https://codequest.dev/schemas/study-plan.v1.json",
  "title": "Core Data Structures & Algorithmic Foundations",
  "slug": "core-dsa-foundations",
  "shortDesc": "Master fundamental algorithmic thinking: contiguous memory invariants, hash lookups, sliding windows, monotonic stacks, and logarithmic search.",
  "goal": "DSA_CORE",
  "level": "BEGINNER",
  "estimatedHours": 32,
  "coverIcon": "BookOpen",
  "tags": ["Arrays", "Hash Tables", "Two Pointers", "Binary Search", "Stacks"],
  "stages": [
    {
      "title": "Stage 1: Contiguous Memory & Hash Invariants",
      "description": "Understand contiguous array storage, CPU cache locality, and how hash table lookups reduce quadratic brute-force searches to linear time.",
      "items": [
        {
          "type": "READING",
          "title": "Contiguous Memory, Pointer Offsets, and Cache Lines",
          "estimatedMins": 12,
          "contentJson": "# Contiguous Memory\n\nArrays allocate sequential blocks in RAM..."
        },
        {
          "type": "PROBLEM",
          "title": "Two Sum Lookup Invariant",
          "estimatedMins": 25,
          "problemSlug": "two-sum"
        },
        {
          "type": "QUIZ",
          "title": "Hash Table Time Complexity & Invariants",
          "estimatedMins": 10,
          "contentJson": "{\"questions\":[{\"q\":\"Why does a hash map provide average O(1) time complexity?\",\"options\":[\"Binary search tree\",\"Direct bucket addressing\",\"Linear scanning\"],\"answer\":1,\"explanation\":\"Hash codes map keys directly to array bucket offsets.\"}]}"
        },
        {
          "type": "CHECKPOINT",
          "title": "Checkpoint: Topic Duel on Arrays",
          "estimatedMins": 20,
          "checkpointRule": "WIN_DUEL_TAG:Arrays"
        }
      ]
    }
  ]
}
```

---

## 4. Admin API Usage

### 1. Dry-Run Schema Validation
Submit roadmap JSON with `dryRun: true` to inspect line-by-line errors without writing to the database:
```bash
curl -X POST http://localhost:5001/api/admin/study-plans/import \
  -H "Content-Type: application/json" \
  -H "x-user-email: alex@nexus.dev" \
  -d '{
    "dryRun": true,
    "planData": <PLAN_JSON>
  }'
```

### 2. Commit & Save Plan
Submit with `dryRun: false` to atomically create the plan, tags, stages, and items:
```bash
curl -X POST http://localhost:5001/api/admin/study-plans/import \
  -H "Content-Type: application/json" \
  -H "x-user-email: alex@nexus.dev" \
  -d '{
    "dryRun": false,
    "planData": <PLAN_JSON>
  }'
```

### 3. Publish Plan Live
Validates all items and transitions roadmap from `DRAFT` to `PUBLISHED`:
```bash
curl -X POST http://localhost:5001/api/admin/study-plans/:id/publish \
  -H "x-user-email: alex@nexus.dev"
```

### 4. Elevating an Account to Admin
Run the CLI script to grant admin privileges:
```bash
npm run make:admin -- user@example.com
```
