# SEO, AEO, GEO & Multi-Site Publishing — Master Playbook (Living SOP)

> **Purpose:** Permanent, step-by-step operating manual for all 4 websites (`toolvaluelab.com`, `images.toolvaluelab.com`, `nexilolabs.com`, `jobs.nexilolabs.com`). Follow every step without skipping. Whenever a new rule, bug, algorithm shift, or winning pattern is discovered, append it to **Section 8: Living Lessons Learned Log** and commit it to `main`.

---

## 1. Golden Operating Rules (Never Skip)
1. **Verify Before Claiming:** Never report a URL as live, an image as uploaded, a test as passing, or a post as indexed without running the live check and reading its output.
2. **Data Over Guessing:** Every new post, queue order change, and FAQ optimization must be tied to verified GSC queries (`28d` / `48h` / Generative AI report / `6m`), Google Trends, or Autocomplete.
3. **Strict Niche Discipline:** Never publish off-niche posts just for impressions (e.g., no `Bilibili` / `MP Scooty` / `YouTube 7s` on `nexilolabs.com`).
4. **Autonomous Routine Execution:** Routine SEO/AEO/GEO improvements, cover generation, cross-linking, tests, git pushes, and indexing pings run autonomously without unnecessary confirmation prompts.
5. **Respect Pauses:** Keep `PAUSE_NEXILOLABS_PUBLISHING = true` until `nexilolabs.com` GSC `Crawled – currently not indexed` validation passes. During validation, strengthen **existing `27` posts** instead of adding new posts.

---

## 2. Site-by-Site Architecture & Repos

| Domain | Platform / Repo | Primary Market & Niche | Key Rules |
|---|---|---|---|
| `toolvaluelab.com` | Next.js (`blog-website`, branch `main`) | Tier-1 US/UK/CA — AI Tools, SaaS Pricing, Dev Infra | Daily `09:00 AM IST` publish from `editorial/queued-toolvaluelab/` |
| `images.toolvaluelab.com` | Next.js (`image-tool`, branch `main`) | Global + India — Browser-local Image/PDF/Exam utilities | Never upload user files; maintain Indian exam presets (`140×60`, `300×100`, PAN, SSC) |
| `nexilolabs.com` | WordPress (`WP REST API` + Site Kit + Rank Math + Surge) | India Tech, AI, SaaS, GST/DPDP Compliance | Strict INR (`₹`) + `18% GST` / UPI / RBI context; **YMYL disclaimers** required on tax/legal/payment posts |
| `jobs.nexilolabs.com` | Next.js (`careerpulse`, branch `master`!) | India Freshers, Off-Campus Drives, Internships | Keep 0-job categories `noindex, follow` and excluded from `sitemap.xml` |

---

## 3. Daily `09:00 AM IST` Autonomous Flow (Keyword-First → Publish → Social → Analysis)

1. **Keyword & Trend Research FIRST (`Agent-Reach` + GSC + Trends):**
   - Run `node scripts/daily-keyword-trend-research.mjs` to pull fresh 48h & 28d GSC queries (`pos 5–35`), **Generative AI / AI Overviews** queries, Google Trends (US/IN), and Autocomplete.
   - Use `Agent-Reach` (`youtube search`, `github search`, `reddit` when logged in, or `search_web` fallback) to capture real-world developer pain points and pricing/tool debates.
   - Inject verified rising keywords into `editorial/queued-toolvaluelab/` priority order, striking-distance post FAQs, and social media hooks/hashtags BEFORE publishing.
2. **Pull Latest Repo & Run Publisher:**
   - Run `node scripts/daily-multi-site-publisher.mjs` in `D:/gemini/antigravity/scratch/blog-website` (keep `PAUSE_NEXILOLABS_PUBLISHING = true`).
   - Confirm queued JSON `imageFile` actually exists in `public/` before promotion (otherwise the publisher skips the file!).
3. **Ensure `1280×720` Master WebP Cover Exists:**
   - Standard size: `1280×720` WebP (`< 100 KB`), dark navy `#061022` with cyan (`#39DCFF`) / violet (`#B292FF`) accents, zero text overlap, zero watermarks.
   - If `image-generator` returns `HTTP 503`, immediately use the deterministic headless Playwright Chromium SVG renderer + `generatePreviewCover(..., previewOnly: false)` from `scripts/blog-images.mjs`.
   - Visually inspect the generated `.webp` via `read_file`.
   - Register the slug + descriptive ALT text in `editorialCovers` inside `src/lib/content.ts`.
4. **Pre-Push Validation:**
   - Ensure quotes inside `editorial/*.json` `"html"` are escaped as `\"`.
   - Run `node --conditions=react-server --import tsx --test tests/web-stories.test.ts` (must pass **3/3**).
   - Run `npm run typecheck` (`tsc --noEmit`, must exit **0**).
5. **Commit, Rebase & Push:**
   - Always run `git pull --rebase --autostash origin main` before `git push origin main` (GitHub Actions / cron may update `editorial/syndication-state.json` or `editorial/blog-images-history.json`).
   - Note: `careerpulse` uses branch **`master`**, not `main`!
6. **Post-Deploy Live Verification & Instant Indexing (Wait 65–120s for Vercel):**
   - Verify `HTTP 200` on: new post URL, AMP Web Story (`/stories/<slug>/`), and cover WebP (`/covers/<slug>.webp`), plus `FAQPage`, `<amp-story`, and cover filename in HTML.
   - Ping Google Indexing API (`pingGoogleIndexing(url)`) → expect `HTTP 200`, and IndexNow (`pingIndexNow(urls, { host })`) → expect `HTTP 200` or `202`.
7. **Social Media Manager & Syndication:**
   - Run `runSocialBroadcast()` (`scripts/social-broadcast.mjs`) for keyword-tagged Telegram, Bluesky, and Mastodon posts.
   - Verify 24h-delayed Dev.to canonical syndication, GitHub Benchmarks (`Avi-2024/ai-saas-benchmarks-2026`), and ready-to-post Reels/Shorts/LinkedIn hooks in `editorial/share-kits/<slug>.md` enriched with today's top keywords.
8. **Deep SEO / AEO / GEO Performance Analysis:**
   - Run `node scripts/seo-tracker.mjs` and `node scripts/run-search-seo-suite.mjs` (10 GSC-integrity skills: settled 28d deltas, striking-distance Pos 5–35, CTR bleed Pos 1–3, mobile vs desktop split, Generative AI / AI Overviews, Web Stories & Image search).
   - Apply at least 1 high-impact FAQ/table/cross-link upgrade to a striking-distance URL if a clear opportunity appears.

---

## 4. Content, Senior SEO, AEO, GEO & YMYL Rules
- **Snippet-Ready Intro:** Open with a 2–3 sentence direct answer (verdict, pricing, or exact rule).
- **Strictly Banned AI Fluff:** Never use *"In today's digital landscape"*, *"Delve into"*, *"Game-changer"*, *"Unlock"*, *"Look no further"*, *"In conclusion"*.
- **Scannable AEO/GEO Structure:**
  - Question-based `H2`/`H3` headings.
  - At least 1 structured comparison `<table>` (pricing, limits, pros/cons, best fit).
  - For AI-chat-style single-recommendation prompts (e.g., *"ClickUp or Trello?"*), give an explicit 1-sentence **single verdict** per persona (`in-house` vs `agency`).
  - Short paragraphs (2–3 lines) + 4–5 crisp FAQs (`FAQPage` JSON-LD).
- **Topic Hub Cross-Linking:** Whenever a query cluster breaks out (e.g., `E-Commerce AI`, `Auth`, `Image CDN`), cross-link all sibling pillar posts bidirectionally.
- **NexiloLabs India E-E-A-T & YMYL Rules:**
  - Use INR (`₹`) pricing, `18% GST` (e.g., `2%` fee = `2.36%` effective with GST), UPI / RuPay / RBI ₹15,000 e-mandate context, and Indian server latency.
  - Tax, legal, compliance, and fintech posts (`GST`, `DPDP`, `UPI`, `Razorpay/Cashfree`, accounting software) **must** include an explicit **"Editorial Disclaimer — not financial/tax/legal advice, consult a CA or legal counsel"** + official govt links (`cbic.gov.in`, `meity.gov.in`, `rbi.org.in`, `npci.org.in`, `indiaai.gov.in`).
  - Keep author name standardized as **`Avi Tamrakar`** (never `Tamarakar`).

---

## 5. AdSense Readiness & Technical Compliance Checklist (All 4 Sites)
Before clicking **Request Review** in AdSense, verify ALL of these on bare URLs (no `?nocache=`):
1. `ca-pub-7565150478866122` AdSense script **and** `<meta name="google-adsense-account" content="ca-pub-7565150478866122">` present on `/`.
2. `/ads.txt` returns `HTTP 200` with exact line: `google.com, pub-7565150478866122, DIRECT, f08c47fec0942fa0`.
3. Legal/Trust pages return `HTTP 200` and are linked in the footer:
   - `/about/`, `/contact/`, `/privacy-policy/` (or `/privacy/`), `/terms-conditions/` (or `/terms/`), `/disclaimer/`, `/editorial-standards/` (or `/editorial-policy/`).
4. Privacy Policy **explicitly discloses** Google AdSense third-party advertising cookies + opt-out links (`https://adssettings.google.com/` and `https://policies.google.com/technologies/ads`). Never leave *"No ad network is integrated"* on a site with AdSense code.
5. **No empty categories** indexed in `sitemap.xml` (`jobs.nexilolabs.com`: 0-job categories get `noindex, follow`).
6. **Site Kit Warning:** Never connect **Google Ads (`AW-` Conversion ID)** when setting up **Google AdSense**!
7. **AdSense Dashboard Checks:** Complete Payments info (exact bank name/address), publish **GDPR** + **US state privacy (CPRA)** messages under **Privacy & messaging**.
8. **Hard Gate Before Claiming "AdSense-Ready":** Live script must verify **all 6 trust pages** (`HTTP 200`), homepage **`<h1>` count = `1`**, all editorial posts **`>= 500` words**, and strong Google indexation (`site:domain`). Never report a site as AdSense-ready without running that full check.

---

## 6. WordPress (`nexilolabs.com`) Operational Notes
- **REST API Auth:** Uses `wpusername9227` Application Password (`scripts/publish-nexilo-editorial.mjs`). Note: Antigravity's WP MCP plugin may point to a different site (`hairaccessories.ae`); always use the `nexilolabs.com` REST API directly.
- **Cache Flush Trap (`Surge`):** If bare URLs (like `/ads.txt`) serve stale/empty content while `?nocache=...` shows fresh content, toggle the `surge/surge` plugin `inactive` → `active` via WP REST API to clear Surge's disk cache.
- **All `27/27` Posts Baseline (2026-12-29):** Featured media `27/27`, FAQ `27/27`, Comparison tables `27/27`, Internal links `>= 2` `27/27`, YMYL disclaimers added on `3493`, `4049`, `4051`, `4069`, `4074`.

---

## 7. Queue Priority Management
- Sort `editorial/queued-toolvaluelab/*.json` by **real GSC impression volume** (highest first), never randomly.
- Current queue (`2026-12-30` → `2027-01-03`, all `1280×720` WebP covers pre-generated):
  1. `2026-12-30` — `clerk-vs-auth0-javascript-saas-authentication-2026` (`63` 6m imp)
  2. `2026-12-31` — `how-to-measure-microsoft-copilot-roi-active-usage-2026` (`30` 6m imp)
  3. `2027-01-01` — `pipedrive-vs-hubspot-vs-zoho-crm-client-delivery-2026` (`16` 6m imp)
  4. `2027-01-02` — `plausible-vs-umami-self-hosted-analytics-2026` (`10` 6m imp)
  5. `2027-01-03` — `cybersecurity-checklist-financial-institutions-fintech-2026` (`1` 6m imp)
- **Next Queue Wave (`2027-01-04+`):** `redis-vs-upstash` pricing/limits (`7` imp breakout) & upgrading existing `vercel-vs-render-nextjs-hosting-2026` (`15` imp).

---

## 8. Living Lessons Learned Log (Append Every New Discovery!)
- **2026-12-28:** `image-generator` (`gemini-nano-banana-3`) can return `HTTP 503`; fallback to headless Playwright Chromium SVG → `generatePreviewCover(..., previewOnly: false)` produces clean `32–43 KB` `1280×720` WebP covers reliably.
- **2026-12-28:** Always use `git pull --rebase --autostash origin main` before `git push origin main` because `editorial/blog-images-history.json` or `syndication-state.json` may have unstaged/remote updates.
- **2026-12-28:** `careerpulse` (`jobs.nexilolabs.com`) uses git branch **`master`**, not `main`.
- **2026-12-28:** `images.toolvaluelab.com/privacy/` previously said *"No ad network is integrated"* while serving `ca-pub-7565150478866122` — always audit Privacy Policy text against live ad scripts.
- **2026-12-29:** On `nexilolabs.com`, **Surge** WordPress cache can cache an empty `/ads.txt` on the bare URL while `?nocache=` returns the real line; always verify bare URLs without query params and toggle `surge/surge` to flush cache.
- **2026-12-29:** `daily-multi-site-publisher.mjs` skips any queued JSON whose `imageFile` does not exist in `public/`. Always pre-generate `public/covers/<slug>.webp` and point `imageFile` to `covers/<slug>.webp`.
- **2026-12-29:** Always check `nexilolabs.com` lifetime GSC exports against live published posts — `86.2%` of lifetime impressions came from deleted/off-niche clusters (`Bilibili`, `MP Scooty`, `GPT-6 Astra`). Keep off-niche topics out!
- **2026-12-29:** `toolvaluelab.com` Generative AI / AI Overviews impressions grew **`+311.9%` WoW** (`67` → `276`), led by **`AI Tools for E-Commerce`** (`0` → `201` on `/best-ai-tools-for-small-ecommerce-businesses-2026/`). Direct tables + cross-linked 3-post hubs accelerate citation → click conversion.
- **2026-12-29:** Added strict NexiloLabs rules doc at `editorial/nexilolabs/NEXILOLABS_STRICT_BLOG_RULES.md` and queued 3 strictly on-niche posts + `1280×720` WebP covers in `editorial/nexilolabs/queued/` (`openai-gpt-6-astra-availability-india-pricing-access-2026`, `ads-in-chatgpt-free-vs-plus-india-guide-2026`, `is-dall-e-still-available-openai-image-model-status-2026`), ready to publish once GSC `Crawled – currently not indexed` validation passes. Off-niche clusters (`Bilibili`, `MP Scooty`, `YouTube 7s`) remain permanently excluded.
- **2026-12-29:** Fixed `scripts/lib/blog-image-compositor.mjs` so the top-left icon badge dynamically renders **`N`** for `NEXILOLABS.COM` and **`T`** for `TOOLVALUELAB.COM`. All strict content/image rules in this Playbook apply across **all 4 websites**.
- **2026-12-29:** Removed the 3 queued `nexilolabs.com` drafts (`editorial/nexilolabs/queued/` + matching WebPs) by user request: do NOT pre-queue time-sensitive AI/news posts while GSC validation is paused — pull fresh trends once validation passes.
- **2026-12-29:** Installed all **35 skills** from `atlan-oss/search-seo-skills` into `C:\Users\abis3\.gemini\config\skills\` and built `scripts/run-search-seo-suite.mjs` (runs 10 core GSC-integrity skills live). Key verified insights on `sc-domain:toolvaluelab.com`: settled 28d (`2026-11-30`→`2026-12-27`) grew **`+576` imp (`154`→`730`, `+374%`)** and **`2×` clicks (`2`→`4`)**; **34.0% (`248` imp)** + all `4` clicks are anonymized long-tail queries; **`98.5%` non-branded SEO**; **Mobile CTR (`1.88%`, pos `35.7`) is 10× Desktop (`0.18%`, pos `56.0`)**; **`images.toolvaluelab.com` drove `110` imp** and **Web Stories drove `35` imp**.
- **2026-12-30:** `daily-multi-site-publisher.mjs` enforces a **`500w` minimum quality gate** on queued ToolValueLab posts (`clerk-vs-auth0` was `420w` and got skipped). Enriched all 5 queued posts to `508–638w` so future cron runs never skip. Always verify word count `>= 550w` when queuing new articles!
- **2026-12-31:** GSC URL Inspection of failed `nexilolabs.com` validation URLs (`aws-mumbai...`, `india-dpdp-act...`) revealed `referringUrls: [dev.to/...]` even though `userCanonical === googleCanonical` and `INDEXING_ALLOWED`. **Rule:** Never syndicate unindexed `nexilolabs.com` posts to Dev.to before the original URL is indexed on Google; wait 7–10 days before re-clicking Validate Fix.
- **2027-01-01:** Installed `Panniantong/Agent-Reach` (`v1.6.3`) in `C:\Users\abis3\.gemini\config\skills\agent-reach\` and `agent-reach` CLI (`github`, `youtube`, `web` verified; `reddit` channel added). When `agent-reach web search` (Exa hosted MCP) hits `RATE_LIMITED`, fall back to built-in `search_web` or `agent-reach youtube` for real-world developer sentiment research on striking-distance posts.
- **2027-01-01 (AdSense Audit Lesson):** Never declare any of the 4 sites AdSense-ready from `/` and `/ads.txt` alone — a full 4-site check caught `404` on `images.toolvaluelab.com/disclaimer/` & `/editorial-policy/`, `404` on `jobs.nexilolabs.com/editorial-policy/`, two `<500w` ToolValueLab posts (`452w`, `487w`), and `nexilolabs.com` homepage `<h1>` count `9` (which requires WP Admin `Appearance -> Editor -> Templates -> Home/Index` because REST `/wp/v2/templates` returns `401`). All repo gaps fixed and live-verified `HTTP 200`.
