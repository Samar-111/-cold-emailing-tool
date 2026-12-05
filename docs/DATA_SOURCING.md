# Indian Startup & Founder Dataset Documentation

## Summary Statistics

- **Total Startups:** 90
- **Total Founder Records:** 176
- **Unique Startup Domains Checked via DNS MX:** 89 (`82` with valid MX records)
- **Publicly Listed Emails Found on Official Sites:** 64 emails across 56 founder/primary-contact records (`3` founder-matched addresses, `53` official company contact addresses)
- **Pattern-Inferred Emails (MX-backed, clearly labeled `Inferred`):** 108
- **Unknown Emails (`Not publicly available`):** 12
- **Independently Mailbox-Verified Emails:** 0 (we do not probe or send to real founder mailboxes)

## Industry Breakdown

| Industry | Startups |
|---|---|
| AI/ML | 16 |
| SaaS | 14 |
| Fintech | 12 |
| Developer Tools | 12 |
| B2B Technology | 8 |
| Edtech | 8 |
| Healthtech | 8 |
| E-commerce | 8 |
| Climate Tech | 4 |
| **Total** | **90** |

## Data Sourcing Methodology

1. **Public Directory Filtering:**
   - Source: `yc-oss` public mirror of the Y Combinator company directory (`https://yc-oss.github.io/api/companies/all.json`).
   - Filtered for `status === "Active"` and verified Indian headquarters (`Bengaluru`, `Mumbai`, `New Delhi`, `Gurugram`, `Hyderabad`, `Pune`, `Chennai`, `Surat`, and India region tags). Non-Indian substring false positives (such as `Indianapolis, US`) were explicitly excluded.
2. **Founder & Company Detail Verification:**
   - Each selected startup's public Y Combinator company page (`https://www.ycombinator.com/companies/<slug>`) was queried to collect verified descriptions, founding years, stage/batch labels, team size, careers/jobs links, founder names, designations, founder bios, and public LinkedIn/Twitter links.
3. **Official Website Inspection:**
   - Official startup homepages, `/contact`, and `/about` pages were checked for `mailto:` links, domain-matched contact emails, and `/careers` URLs.

## Field Verification Policy

- **Verified from public directories / official pages:** Company name, description, industry, headquarters, website, founded year (where listed), stage/batch, source URL, founder names, designations, founder bios, LinkedIn URLs (where listed on YC), and publicly listed website contact emails.
- **Incomplete / Missing Fields:** Stored as `null` or `"Not publicly available"` (e.g., `12` founders have `Unknown` email status when no public email or valid MX domain exists; founders without a public LinkedIn link on YC have `linkedinUrl: null`).
- **Dataset Files:**
  - `data/indian_startups.json` — Structured JSON seeded by `prisma/seed.ts`
  - `data/indian_startups.csv` — Flattened CSV dataset (176 founder rows) compatible with the in-app CSV Importer
