# NexiloLabs — Strict Blog Writing & Image Generation Rules

> **Scope:** Mandatory for EVERY future draft, update, and queued article on `nexilolabs.com`. No exceptions.

## 1. Strict Niche Rule
- **ALLOWED Pillars:** AI Tools & Models, SaaS & Business Software, Developer/Cloud Infra, Indian Tech/Compliance (GST ITC, DPDP, RBI/UPI, CERT-In).
- **STRICTLY EXCLUDED:** Government schemes (MP Scooty, 12th Laptop Yojana), creator-payout off-niche topics (Bilibili monetization), generic YouTube tips (7-second rule). Do NOT publish or recreate these even if they show legacy GSC impressions.

## 2. Metadata & Slug Rules
- **Meta Title:** `< 60` characters, front-load primary keyword, include `(2026)` or `India` where natural.
- **Meta Description:** `< 155` characters, concrete INR savings, fees, availability status, or actionable takeaway.
- **URL Slug:** Clean, lowercase, hyphenated, no filler stop-words.

## 3. Snippet-Ready Intro & Banned AI Fluff
- Start with a **2–3 sentence direct answer** (verdict, availability status, INR pricing, or exact rule).
- **STRICTLY BANNED PHRASES:**
  - `"In today's digital landscape"`
  - `"Delve into"`
  - `"Game-changer"`
  - `"Unlock"`
  - `"Look no further"`
  - `"In conclusion"`
  - Vague filler intros or unverified hype.

## 4. Hyper-Local Indian Context, Facts & YMYL Safety
- Use **INR (`₹`)** pricing estimates alongside official USD list prices where applicable.
- Factor in **`18% GST`** on cloud/SaaS invoices and Indian payment realities (**UPI**, **RuPay**, **RBI recurring e-mandates**, Indian server latency).
- Cite **official primary sources** (`openai.com`, `help.openai.com`, `cbic.gov.in`, `meity.gov.in`, `rbi.org.in`, `npci.org.in`, `indiaai.gov.in`).
- **Never fabricate release dates, pricing, or unverified rumor features.** When covering a rumored/confused model name (e.g., `"GPT-6 Astra"`), state clearly what is verified on official docs versus what is unverified.
- **YMYL / Legal / Tax / Payment Posts:** Always include an explicit **Editorial Disclaimer** stating the content is for educational purposes and readers should consult a CA or legal advisor.
- Standardize author name strictly as **`Avi Tamrakar`** (never `Tamarakar`).

## 5. Scannable Structure, Links & FAQs
- Question-based `H2` / `H3` headings.
- Short paragraphs (`2–3` lines max).
- At least **1 structured comparison `<table>`** (INR cost, availability/limits, pros/cons, best fit).
- Include **3+ contextual internal links** to live `nexilolabs.com` pillar posts.
- End with **4–5 crisp India-specific FAQs** (`H3` questions, `40–55` words each).

## 6. Master Featured Image Rules (`1280×720` WebP)
- Exact dimensions: **`1280×720`**, format: **WebP** (`< 100 KB`, target `30–50 KB`).
- Master brand palette: dark navy (`#061022`) background, cyan (`#39DCFF`) / violet (`#B292FF`) accents, clean right-side vector/3D-style illustration with **zero text inside the illustration** and **zero overlapping headline text**.
- Use clean descriptive filenames (`<slug>.webp`, never `WhatsApp-Image-...`).
- Always include descriptive ALT text referencing the topic & brand (`Nexilo Labs`).
- Visually inspect every generated WebP before committing/uploading.
- Fallback: If `image-generator` returns `HTTP 503`, use headless Playwright Chromium SVG + `generatePreviewCover(..., previewOnly: false)`.

## 7. Validation & Publishing Gate
- Keep `PAUSE_NEXILOLABS_PUBLISHING = true` until `nexilolabs.com` GSC `Crawled – currently not indexed` validation passes.
- After publishing/updating: verify bare URL `HTTP 200`, flush **Surge** cache if stale, and ping **Google Indexing API (`200`)** + **IndexNow (`200/202`)**.
