# FounderReach AI — System Architecture

## 1. High-Level Architecture

```mermaid
flowchart LR
  UI["Next.js 15 App Router UI<br/>(Tailwind + Lucide + Recharts + Framer Motion)"] --> API["Next.js API Routes<br/>(Zod Validation)"]
  API --> Parser["Dual Resume Parser<br/>(Python pdfplumber/docx + Node fallback)"]
  API --> Matcher["Hybrid Matching Engine<br/>(5-Factor Weights + TF-IDF Cosine)"]
  API --> MailGen["Personalized Email Engine<br/>(Optional Ollama + Deterministic Fallback)"]
  API --> DNS["Email Checker<br/>(Regex + Disposable + dns.resolveMx)"]
  API --> Prisma["Prisma ORM"]
  Prisma --> DB[("SQLite (dev.db) / PostgreSQL")]
```

## 2. Database Schema (15 Relational Models)

Defined in [prisma/schema.prisma](../prisma/schema.prisma):
- **User & Profile:** `User`, `UserProfile`, `Education`, `Experience`, `Project`, `Skill`
- **Startup & Founder Data:** `Startup`, `Founder`, `FounderSource`, `FounderEmail`
- **Matching & Outreach Workflow:** `Match`, `SavedFounder`, `EmailDraft`, `Outreach`, `FollowUp`

All relationships enforce foreign keys (`onDelete: Cascade`), uniqueness constraints (`slug`, `[startupId, name]`, `[userId, founderId]`, `[profileId, name]`), and query indexes.

## 3. Core API Endpoints

- `GET /api/overview` — Live dashboard metrics, outreach pipeline counts, industry distribution, top recommendations
- `GET / PUT /api/profile` — Profile CRUD + automatic match recomputation across all founders
- `POST /api/resume/parse` — Safe file upload (<=5 MB PDF/DOCX/TXT) -> structured extraction preview
- `GET /api/founders` — Search, multi-facet filter, sort, pagination
- `GET /api/founders/[id]` — Founder detail, 5-factor match breakdown, sources, emails
- `POST /api/founders/[id]/save` — Save/unsave or dismiss/restore founder
- `POST /api/founders/[id]/verify-email` — Live syntax, disposable, and DNS MX check
- `POST /api/emails/generate` — Personalized draft generation (Ollama optional + deterministic fallback)
- `GET /api/emails/drafts`, `PATCH / DELETE /api/emails/drafts/[id]` — Draft editor CRUD
- `POST /api/emails/test-send` — Own-email-only SMTP test preview with explicit confirmation guard
- `GET / POST /api/outreach`, `PATCH /api/outreach/[id]` — Outreach status, notes, and follow-up date tracking
- `GET / POST /api/startups`, `PATCH /api/startups/[id]`, `POST /api/startups/import`, `GET /api/startups/export` — Startup database CRUD + CSV import/export
- `GET /api/settings` — Safe runtime status (SMTP, Ollama, DB audit counts)

## 4. Safety & Security Controls

- **Zero real founder emails sent:** `POST /api/emails/test-send` rejects any recipient not matching the user's own `UserProfile.email`.
- **Upload restrictions:** Enforces 5 MB max size and `.pdf` / `.docx` / `.txt` extension checks, writing to OS temp files that are immediately unlinked.
- **No committed secrets:** `.env` and `*.db` are excluded in `.gitignore`; `.env.example` contains placeholders only.
