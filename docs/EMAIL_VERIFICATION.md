# Email Finding & Verification Methodology

## 1. Transparent Discovery Sources

FounderReach AI discovers and classifies founder contact addresses using strictly permitted, verifiable channels:
1. **Official Company Contact & About Pages:** Extracts `mailto:` links and domain-matched contact addresses published on the startup's official domain (e.g., `founders@...`, `hello@...`, `team@...`, or founder-named emails).
2. **Publicly Listed Founder Information:** Matches founder first/last names against publicly listed company webpage emails when present.
3. **Company Email-Pattern Inference (Strictly Labeled):** Only when no public email exists *and* the startup's website domain has valid DNS MX records, we infer `firstname@companydomain` and mark it **`Inferred`**.

> **Important:** Inferred addresses are **never** presented as verified.

---

## 2. Five-Tier Verification Status Taxonomy

| Status | Meaning | Count in Seeded DB |
|---|---|---|
| `Verified` | Independently confirmed deliverable mailbox | 0 |
| `Publicly listed, not independently verified` | Found on official startup website/directory | 56 founder/contact records |
| `Inferred` | Pattern-inferred on MX-valid domain | 108 |
| `Invalid` | Failed syntax validation or disposable domain | 0 |
| `Unknown` | No public email or valid MX domain | 12 |

---

## 3. Implemented Free Technical Checks (`src/lib/email-verification.ts`)

Users can trigger live checks from any Founder Profile page (`POST /api/founders/[id]/verify-email`):
1. **Syntax Validation:** Regex validation ensuring proper local-part, `@`, and TLD formatting.
2. **Disposable Domain Detection:** Screens against known temporary-inbox domains (`mailinator.com`, `guerrillamail.com`, `tempmail.com`, `10minutemail.com`, `yopmail.com`, etc.).
3. **DNS MX Record Lookup:** Queries live MX records via Node.js `dns/promises.resolveMx(domain)`. During dataset curation, **82 of 89** unique startup domains resolved valid MX records.

**Technical Limitation:** Passing syntax and DNS MX checks proves only that the *domain* is configured to accept email. Genuine individual mailbox verification requires SMTP/RCPT verification infrastructure (which also encounters catch-all servers and rate limits) and cannot be guaranteed by DNS checks alone.

---

## 4. Commercial Verification at Scale & Cost Breakdown per 1,000 Founders

| Cost Component | Implementation / Approach | Estimated Cost / 1,000 Founders |
|---|---|---|
| **Public Email Discovery** | Automated parsing of official `/contact` and `/about` pages + directory metadata | **~$0** (included in base compute) |
| **Domain & MX Checks** | Native DNS MX resolution + regex + disposable list | **~$0** (free standard DNS) |
| **Paid Mailbox Verification (Optional at scale)** | Commercial API (e.g., ZeroBounce / NeverBounce / MillionVerifier) | **~$3 – $10** *(estimated range based on typical tiered API pricing; not integrated in this app)* |
| **Manual Research & QA** | Human verification of bounce-prone or missing founder addresses | **~4 – 8 hours** *(depends on labor rate; ~$0 for personal student outreach)* |
