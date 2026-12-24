---
name: blog-image-generator
description: End-to-end automated blog featured image generation pipeline for toolvaluelab.com and nexilolabs.com using 3D AI illustrations, Sharp/SVG compositing, SEO metadata, and publishing.
---

# Blog Image Generator

Orchestrates the full featured-image workflow:
1. Reads article title, headings, excerpt/intro, category, and primary topic.
2. Generates a clean 3D technology editorial illustration (no random text inside the AI artwork) via Antigravity's built-in `image-generator` (Nano Banana / Imagen).
3. Delegates layout & typography compositing to `featured-image-designer` (`scripts/lib/blog-image-compositor.mjs`).
4. Delegates SEO filename, ALT text, and media title generation to `image-seo-optimizer` (`scripts/lib/image-seo.mjs`).
5. Publishes to WordPress (`wordpress-image-publisher`) or ToolValueLab GitHub/Vercel (`github-image-deployer`), recording every run in `editorial/blog-images-history.json`.

## Master Design Template (Locked)
- **Canvas:** `1280 x 720` WebP (`quality: 82–88`, `< 100 KB`)
- **Background:** `#061022` → `#0A1632` → `#081231` with `#39DCFF` / `#B292FF` ambient glow
- **Typography:** Montserrat ExtraBold `800` (`51px–66px` headline, `42px–50px` `#39DCFF → #B292FF` highlight, `24px` `#E1EAFF` keywords), vertically centered left text group
- **Illustration:** `700px` topic-specific 3D artwork (never generic cubes, never reused across articles) blended seamlessly via radial alpha mask (zero rectangular edges)
- **Dynamic per article:** Headline, highlighted secondary headline, supporting keywords, topic-specific 3D illustration, website branding (`TOOLVALUELAB.COM` / `NEXILOLABS.COM`), SEO filename, and ALT text.

## Guardrails
- Never enable paid APIs or billing; use included AI generation quota only.
- If free image generation quota is exhausted, pause generation and report it.
- Never replace already-optimized live images unless explicitly requested.
- Prevent duplicate processing via `editorial/blog-images-history.json`.
