# FounderReach AI — Product & Engineering Methodology

**Product:** FounderReach AI  
**Tagline:** *Find the right founders. Build meaningful connections. Get closer to your next opportunity.*

---

## 1. Approach

Students and early-career builders in India face a recurring cold-outreach problem: generic "spray-and-pray" emails get ignored by startup founders, while manually researching dozens of startups, reading founder backgrounds, finding legitimate contact paths, and tailoring each message takes hours per application.

Taking workflow inspiration from **Mapped** (`mpped.com`)—specifically its resume-first onboarding, transparent "Why Matched" connection tags, side-by-side email review studio, and anti-"AI slop" factual grounding—we designed **FounderReach AI** as an end-to-end, safety-first outreach workspace tailored to the Indian startup ecosystem.

Key product decisions:
- **Explainability over opaque AI scores:** Every match score (0–100) decomposes into five transparent criteria (`Skill`, `Domain`, `Experience & Projects`, `Role`, and `Location/Stage`) with explicit overlap facts.
- **Factually grounded, concise outreach:** Cold emails target 80–130 words and cite only verified user projects, skills, education, and startup/founder facts present in the database.
- **Safety and honesty by design:** Real founder sending is disabled in this application. Pattern-inferred emails are always labeled `Inferred` and never disguised as `Verified`. No fake metrics, placeholder founders, or simulated email deliveries are used.

---

## 2. Data sourcing

Rather than generating synthetic startup lists, we curated a real, verifiable dataset of **90 active Indian startups** and **176 founders** spanning **AI/ML (16)**, **SaaS (14)**, **Fintech (12)**, **Developer Tools (12)**, **B2B Technology (8)**, **Edtech (8)**, **Healthtech (8)**, **E-commerce (8)**, and **Climate Tech (4)**.

### Sourcing workflow
1. **Primary Directory Discovery:** We queried the public `yc-oss` JSON mirror of the Y Combinator company directory (`https://yc-oss.github.io/api/companies/all.json`), filtering strictly for active companies with verified Indian headquarters (`Bengaluru`, `Mumbai`, `New Delhi`, `Gurugram`, `Hyderabad`, `Pune`, `Chennai`, `Surat`, and India region tags) while explicitly excluding false substring matches such as `Indianapolis, US`.
2. **Official Profile Enrichment:** For each selected company, our curation pipeline retrieved its public Y Combinator company page (`https://www.ycombinator.com/companies/<slug>`) to extract verified founding years, stage/batch labels, team sizes, long descriptions, job posting links, founder names, designations, founder bios, and publicly listed LinkedIn/Twitter URLs.
3. **Official Website Inspection:** We inspected each startup's official homepage, `/contact`, and `/about` pages (respecting timeouts and public HTML only) to locate careers links and publicly listed email addresses (`mailto:` links and domain-matched public contact addresses).
4. **Data Completeness & Auditability:** Every startup and founder record stores its `sourceUrl` and a calculated completeness score (0–100%). Missing fields are stored as `null` or `"Not publicly available"`—never fabricated.

Full dataset breakdown and verification counts are documented in [DATA_SOURCING.md](./DATA_SOURCING.md).

---

## 3. Email-finding method

FounderReach AI uses a transparent, five-tier email verification taxonomy:
1. `Verified` — Independently confirmed deliverable mailbox (currently **0** in the seeded dataset, as live SMTP/commercial mailbox probing is not executed against real founders).
2. `Publicly listed, not independently verified` — Discovered directly on an official startup webpage or contact page (**56** founder/primary-contact records backed by **64** publicly listed emails, comprising **3** founder-matched addresses and **53** official company contact addresses such as `founders@...`, `hello@...`, or `team@...`).
3. `Inferred` — Pattern-inferred (`first@companydomain`) only when the startup's website domain passes live DNS MX resolution (**108** records, explicitly badged `Inferred`).
4. `Invalid` — Failed syntax regex or flagged as a disposable email domain.
5. `Unknown` — No public email and no valid MX-backed domain (**12** records).

### Implemented Free Technical Checks
- **Syntax validation:** RFC-compliant regular expression checks (`src/lib/email-verification.ts`).
- **Disposable domain screening:** Blocks known temporary-inbox domains (`mailinator.com`, `guerrillamail.com`, `yopmail.com`, etc.).
- **Live DNS MX lookup:** Uses Node.js `dns/promises.resolveMx(domain)` (and `nslookup -type=mx` during dataset curation, confirming **82 of 89** unique startup domains have valid MX records).

Importantly, syntax and DNS MX checks only verify that a domain *can receive mail*; genuine mailbox existence requires SMTP/commercial verification infrastructure and cannot be guaranteed by DNS alone. Detailed scaling options are documented in [EMAIL_VERIFICATION.md](./EMAIL_VERIFICATION.md).

---

## 4. Matching and personalisation

### Hybrid Matching Engine (`src/lib/matching.ts`)
Each user profile is scored deterministically against all 176 founder records out of 100 points:

| Criterion | Weight | Signals Evaluated |
|---|---|---|
| **A. Skill Compatibility** | **30%** | Direct skill mentions in startup/founder text + curated industry-to-skill affinity matrix (e.g., `Python`, `RAG`, `LangChain`, `FastAPI` for AI/ML; `TypeScript`, `Next.js`, `Node.js`, `PostgreSQL` for SaaS/DevTools). |
| **B. Domain Compatibility** | **25%** | Overlap between user career interests / preferred domains and startup industry, subindustry, and tags. |
| **C. Experience & Projects** | **20%** | Relevant user projects (e.g., *VibeCode*, *MedQueue AI*, *Nexus Cart*, *CartPilot AI*), internship roles, and **TF-IDF cosine similarity** between user profile text and startup+founder corpus. |
| **D. Role Compatibility** | **15%** | Alignment with target internship/engineering roles, technical founder presence, and active careers/jobs links. |
| **E. Location & Stage** | **10%** | Match with preferred Indian cities/remote options and startup stage. |

Each match outputs a concise `primaryConnection` tag, 3–4 human-readable explanation bullets, and an `overlapFacts` payload (`matchedSkills`, `matchedDomains`, `matchedProjects`, `matchedExperiences`) rendered on the Founder Profile page (`Why this founder is relevant to you`).

### Personalized Email Generation (`src/lib/email-generator.ts`)
- Reads `overlapFacts`, user education, relevant projects/experience, and verified startup/founder details.
- Optionally queries a local **Ollama** instance (`OLLAMA_BASE_URL` / `OLLAMA_MODEL`) with strict JSON output and word-count validation.
- Automatically falls back to a deterministic factual-grounding template engine producing concise **80–130 word** emails with a highlighted personalization sentence and an explicit **"Grounded Facts Used"** audit trail.

---

## 5. Tools and AI used

- **Resume Parsing:** Local Python script (`python/parse_resume.py`) using `pdfplumber` and `pypdf` for PDFs and `python-docx` / XML parsing for DOCX, paired with Node.js `pdf-parse` and `mammoth` fallbacks (`src/lib/resume-parser.ts`) plus structured regex/dictionary extraction.
- **Semantic & Hybrid Matching:** Deterministic weighted scoring combined with in-process TF-IDF log-weighted cosine similarity in TypeScript (no paid embedding API required; optional local Python `sentence-transformers` hook documented in `.env.example`).
- **Email Generation:** Local open-source LLM support via **Ollama** (`llama3.2` or compatible local model) with automatic fallback to our deterministic personalization engine.
- **Development & Research Tooling:** Python (`requests`, `BeautifulSoup4`), TypeScript, Prisma ORM, Vitest, and browser inspection of `mpped.com` for workflow benchmarking.

---

## 6. Tech stack and architecture

- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Lucide React icons, Framer Motion, Recharts.
- **Backend:** Next.js Route Handlers (`src/app/api/*`) with Zod schema validation (`zod`), Node `dns/promises` for MX lookups, and `nodemailer` strictly gated for opt-in own-email test previews.
- **Database:** Prisma ORM (`prisma/schema.prisma`) with **SQLite** (`file:./dev.db`) for self-contained local execution and zero-cost portability to PostgreSQL/Supabase (`DATABASE_URL`).
- **Schema Models (15):** `User`, `UserProfile`, `Education`, `Experience`, `Project`, `Skill`, `Startup`, `Founder`, `FounderSource`, `FounderEmail`, `Match`, `SavedFounder`, `EmailDraft`, `Outreach`, and `FollowUp`.

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full system diagram and API reference.

---

## 7. Costs

### Current Running Cost (Implemented Stack): **$0 / month**
- **Database:** SQLite local file (`$0`); Supabase/Neon PostgreSQL free tier if hosted (`$0`).
- **Resume Parsing & Matching:** Local `pdfplumber` / `pdf-parse` / `mammoth` + TypeScript TF-IDF (`$0`).
- **Email Generation:** Deterministic template engine + optional local Ollama (`$0`).
- **Hosting:** Vercel Hobby tier / local deployment (`$0`).

### Estimated Scaling Cost per 1,000 Founders (Clearly Labeled Estimates)
| Pipeline Step | Approach | Estimated Cost / 1,000 Founders | Notes |
|---|---|---|---|
| **1. Public Email Discovery** | Official website `/contact`, `/about`, and public directory parsing | **~$0** (compute/bandwidth only) | Covered by existing worker/cron hosting. |
| **2. Domain & DNS MX Checks** | Native `dns.resolveMx` + syntax/disposable checks | **~$0** | Free standard DNS queries. |
| **3. Paid Mailbox Verification (if used at scale)** | Commercial verification API (e.g., ZeroBounce, NeverBounce, MillionVerifier) | **~$3 – $10** (estimated range; volume-dependent) | Optional for confirming catch-all/SMTP deliverability before live sending; **not integrated or required** in this assignment. |
| **4. Manual Research / QA** | Human verification of founder LinkedIn/roles where public directories are incomplete | **~4 – 8 hours** (~$0 if self-researched; labor-dependent if outsourced) | Recommended for high-priority target lists. |

---

## 8. Limitations and trade-offs

1. **No real founder email delivery:** Sending to actual founders is intentionally blocked. The app supports copy-to-clipboard, `mailto:` handoff, and own-email SMTP test previews only.
2. **Dataset scope (90 startups / 176 founders):** Prioritized verified YC India records and official startup websites over large unverified scraped lists. Non-YC Indian startups can be added via the UI or CSV import.
3. **Mailbox deliverability vs. MX validity:** Without paid SMTP verification infrastructure, inferred addresses (`first@domain`) and even publicly listed general addresses (`hello@domain`) cannot be guaranteed bounce-free.
4. **Heuristic resume parsing:** Regex + section-based extraction works cleanly on standard single/two-column PDF/DOCX resumes, but image-only scanned PDFs (without OCR) or heavily stylized multi-column layouts may miss fields—mitigated by the mandatory editable confirmation step.
5. **Single-workspace local SQLite default:** Currently defaults to an editable single-user workspace (`Samar Anand` pre-seeded) without login walls so evaluators can test every screen immediately; multi-tenant auth (NextAuth/Clerk) is straightforward to add via the `User` model.

---

## 9. Beyond the product (brownie points)

Implemented beyond minimum requirements:
- **Live DNS MX Verification Endpoint (`/api/founders/[id]/verify-email`)**: Runs real-time syntax, disposable domain, and DNS MX checks directly from any Founder Profile page.
- **Full CSV Import/Export + Duplicate Prevention (`/database`)**: Export all 90+ startups and 176+ founders, or import custom CSV lists with automatic duplicate company/founder skipping and match recomputation.
- **Factual Grounding Audit Trail (`/drafts`)**: Displays the exact `Facts Used` chips and highlights the personalized connection sentence in every generated draft.

Future roadmap:
1. **Multi-source enrichment:** Integrate Startup India / MCA public registries and official engineering blog feeds to surface non-YC early-stage startups and recent product launches.
2. **Opt-in Gmail / Outlook OAuth Draft Sync:** Create drafts directly inside the user's own Gmail/Outlook `Drafts` folder (similar to Mapped's deferred OAuth model) while keeping human review mandatory.
3. **Local `sentence-transformers` embedding microservice:** Optional `all-MiniLM-L6-v2` semantic index for deeper matching between project descriptions and startup problem statements.
4. **Automated Follow-up Cadence Reminders:** Surface 7/14/21-day follow-up draft suggestions in the Outreach Tracker when a contacted founder has not replied.
