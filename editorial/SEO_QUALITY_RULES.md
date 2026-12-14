# ToolValueLab & NexiloLabs — Mandatory SEO, Indexing & Web Stories Rules

Apply these non-negotiable rules before queuing, publishing, or updating any article, page, or Web Story on `toolvaluelab.com` and `nexilolabs.com`:

## 1. Content Depth & Anti-Thin-Content Gate
- **Minimum Depth:** Target **900–1,200+ words** for new cornerstone posts (hard floor: never publish `< 700` words).
- **Required Structure:** Every article must include:
  - Concise `<p class="lead">` hook with real entities/numbers.
  - At least one structured `<table>` (pricing/specs/benchmark comparison).
  - Numbered `<ol>` or bulleted `<ul>` engineering/compliance checklist.
  - `<h2>Frequently Asked Questions</h2>` with `<h3>` + `<p>` pairs (powers `FAQPage` JSON-LD on ToolValueLab and Buyer FAQ slides in Web Stories).
- **Zero Speculative / Junk Terms:** Never publish unannounced rumor terms (`GPT-6`, `iPhone 18`, unrelated schemes like `scooty`/`yojana`) in titles, body, anchor text, tags, or JSON-LD.

## 2. Crawl Hygiene, Sitemaps & Redirects
- Keep low-value WordPress archives (`category`, `tag`, `author`, `date`, `pt_product_sitemap`) set to `follow, noindex` and excluded from `sitemap_index.xml`.
- Block `/feed/`, `*/feed/`, `/comments/feed/`, `/author/`, `/?s=`, and `/search/` in `robots.txt`.
- Retire obsolete/mistyped slugs cleanly with `301` redirects to the closest live high-depth guide rather than leaving `404`s.
- Always link each new post to `2+` live `HTTP 200` internal guides (and `images.toolvaluelab.com` tools where contextually relevant) so `0` orphan posts exist.

## 3. AMP Web Stories Quality Gate (`toolvaluelab.com/stories/`)
- Serve standalone AMP HTML via Route Handler (`src/app/stories/[slug]/route.ts`), bypassing Next.js `RootLayout` scripts.
- Use verified copyright-free photography (`public/story-photos/`) — never empty placeholder wireframes or burned-in text on `poster-portrait-src` (`720x960` `3:4`).
- Keep `publisher-logo-src` opaque `1:1` PNG (`192x192` at `public/brand/story-logo.png`).
- Use complete unbroken sentences (`fitCompleteCopy` / `formatCompactMetric`, avoid awkward `...` mid-sentence cutoffs) and inspect real browser screenshots via `read_file` after visual changes.
- Keep `<amp-story-page-outlink layout="nodisplay">` strictly on the final slide (`<= 20` char label like `Read Full Guide`) and verify `PASS (0 errors)` with `amphtml-validator`.

## 4. Speed, Indexing & Off-Page Syndication
- Keep WordPress (`nexilolabs.com`) trimmed to essential plugins with `Surge` disk cache warmed (`<1.5s` TTFB).
- Submit every new article and Web Story URL immediately to **Google Indexing API** + **IndexNow**, plus 24h-delayed **Dev.to `canonical_url` syndication** and **GitHub Benchmarks** sync via `scripts/daily-multi-site-publisher.mjs`.
- Never depend solely on bulk GSC `"Validate Fix"` when historical `/feed/` URLs remain in the list — request manual indexing via URL Inspection for top upgraded guides too.
