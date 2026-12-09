# FounderReach AI

**Find the right founders. Build meaningful connections. Get closer to your next opportunity.**

FounderReach AI is an open-source, safety-first AI cold-outreach platform for discovering and contacting founders of Indian startups. Inspired by the clarity and usability of Mapped (`mpped.com`), it combines local resume parsing, an explainable 5-factor founder matching engine, factually grounded cold email generation, transparent email verification, and an outreach tracker—built without paid APIs.

**LIVE DEMO: https://cold-emailing-tool.vercel.app/

---

**SCREENSHOTS
<img width="1917" height="967" alt="Screenshot 2026-12-09 192538" src="https://github.com/user-attachments/assets/1f39909a-0b48-4222-9d24-5baf7ace539a" />
<img width="1917" height="966" alt="Screenshot 2026-12-09 192657" src="https://github.com/user-attachments/assets/c16b2762-30b3-429a-9c6c-ffaa5318c4f1" />
<img width="1917" height="970" alt="Screenshot 2026-12-09 192721" src="https://github.com/user-attachments/assets/88ff1ef7-9ef7-4754-a4d4-be78d424b668" />

---

## Core Features

- **Public Homepage (`/`), Sign In (`/login`), & Onboarding (`/signup`)**: Editorial landing experience with interactive product previews, animated ambient backgrounds, local workspace login, and quick access to the pre-seeded demo profile (**Samar Anand**).
- **Dashboard Overview (`/dashboard`)**: Live profile completion, database counts, outreach pipeline summary, top recommended founders, recently saved founders, and upcoming follow-up reminders.
- **My Profile & Resume Onboarding (`/profile`)**: Drag-and-drop PDF/DOCX/TXT resume upload (local Python `pdfplumber`/`pypdf`/`python-docx` with Node `pdf-parse`/`mammoth` fallback) into an editable confirmation workflow.
- **Discover Founders (`/discover`)**: Search, multi-facet filter (industry, city, minimum match score), sort, grid/list toggle, paginate, save, or dismiss across **176 founders** from **90 Indian startups**.
- **Founder Profile & Match Explanation (`/founders/[id]`)**: Displays *"Why this founder is relevant to you"* with a 100-point breakdown (`Skill 30%`, `Domain 25%`, `Projects & Experience 20%`, `Role 15%`, `Location & Stage 10%` + TF-IDF cosine similarity), verified source links, and live DNS MX & syntax checking.
- **Email Drafts Studio (`/drafts`)**: 3-pane composition studio with tone controls (`Professional`, `Friendly`, `Direct`), highlighted connection sentence, grounded `Why this email feels personal` verification chips, word-count guide (80–130 words), copy-to-clipboard, `mailto:` handoff, and strictly gated own-email SMTP test preview.
- **Outreach Tracker (`/tracker`)**: Manage outreach statuses (`Draft`, `Reviewed`, `Test Sent`, `Ready to Send`, `Contacted`, `Replied`, `Follow-up Needed`, `Not Interested`), notes, and follow-up dates.
- **Startup Database Explorer (`/database`)**: Browse all 90+ Indian startups, view completeness scores and verification labels, add startups manually (with duplicate prevention), and import/export CSV datasets.
- **Settings (`/settings`)**: Live inspection of local Ollama connection, SMTP test-send configuration, and dataset verification metrics.

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Lucide React, Framer Motion, Recharts
- **Backend:** Next.js API Routes, Zod validation, Node `dns/promises`, Nodemailer
- **Database:** SQLite via Prisma ORM (portable to PostgreSQL / Supabase via `DATABASE_URL`)
- **Resume Parsing:** Python (`pdfplumber`, `pypdf`, `python-docx`) + Node.js (`pdf-parse`, `mammoth`)
- **AI / Matching:** Deterministic weighted scoring + TF-IDF cosine similarity + optional local Ollama (`llama3.2`) with deterministic email generation fallback
- **Testing:** Vitest

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js 20+ and `pnpm` (or `npm`)
- Python 3.10+ (optional; enhances PDF/DOCX extraction via `python/parse_resume.py`, with automatic Node fallback)

### 2. Clone & Install
```bash
git clone https://github.com/Samar-111/-cold-emailing-tool.git
cd -cold-emailing-tool
pnpm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Set your PostgreSQL connection strings in `.env` (for example, a free **Neon** database):
- `DATABASE_URL` — Pooled PostgreSQL connection string (`-pooler`)
- `DIRECT_URL` — Direct PostgreSQL connection string (for `prisma db push`)
- `OLLAMA_BASE_URL` / `OLLAMA_MODEL` — optional local Ollama for email phrasing
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — strictly for **own-email test previews**

### 4. Initialize & Seed Database
```bash
pnpm exec prisma generate
pnpm run db:push
pnpm run db:seed
```
This seeds **90 Indian startups**, **176 founders**, verified source & email status records, pre-computed match scores, and the editable demo profile.

### 5. Run Locally
```bash
pnpm dev
```
Open `http://localhost:3000`.

### 6. Run Tests & Production Build
```bash
pnpm test
pnpm run build
pnpm start
```

---

## Deployment Instructions (Vercel / Free Hosting)

1. Provision a free PostgreSQL database on **Supabase** or **Neon** (SQLite local files are ephemeral on serverless hosts).
2. Update `prisma/schema.prisma` datasource `provider = "postgresql"` if deploying to Postgres, and set `DATABASE_URL` in your hosting environment variables.
3. Run `npx prisma db push && npx tsx prisma/seed.ts` against the hosted database.
4. Deploy the Next.js app to **Vercel** (`vercel --prod`). Note: Pure Node `pdf-parse` and `mammoth` handle resume parsing automatically in serverless environments where Python is absent.

---

## Dataset & Email Verification Overview

- **Startups:** 90 active Indian startups across AI/ML, SaaS, Fintech, Developer Tools, B2B Technology, Edtech, Healthtech, E-commerce, and Climate Tech.
- **Founders:** 176 real founder records sourced from the public Y Combinator directory (`yc-oss` + `ycombinator.com/companies/<slug>`) and official startup websites.
- **Email Verification:**
  - `Publicly listed, not independently verified`: 56 records (64 public emails discovered on official sites)
  - `Inferred` (MX-checked domain pattern): 108 records
  - `Unknown`: 12 records
  - `Verified` (mailbox-verified): 0 (no probing or real outreach emails are sent)

---

## Documentation

- [docs/METHODOLOGY.md](./docs/METHODOLOGY.md) — Full product, data, matching, AI, cost, and trade-off methodology
- [docs/DATA_SOURCING.md](./docs/DATA_SOURCING.md) — Dataset breakdown, sources, and field verification audit
- [docs/EMAIL_VERIFICATION.md](./docs/EMAIL_VERIFICATION.md) — Email discovery, MX verification, and cost per 1,000 founders
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System architecture, database schema, and API reference

---

## Limitations & Safety Policy

- **No real founder emails are sent.** Only own-email SMTP test previews (if configured) and manual copy / `mailto:` workflows are supported.
- **Inferred emails are never labeled verified.**
- **Free technical checks (syntax + DNS MX)** confirm domain mail routing, not individual mailbox deliverability.
