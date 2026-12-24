---
name: image-seo-optimizer
description: Generates SEO-friendly lowercase-hyphenated filenames, natural descriptive ALT text, and media titles while enforcing WebP quality (85-90) and <100KB target size.
---

# Image SEO Optimizer

## Rules
- **Filename:** lowercase, hyphenated, slug-matched (`<slug>.webp`).
- **ALT Text:** unique, natural description of the actual 3D illustration + article topic, avoiding keyword stuffing.
- **Media Title:** clean editorial title for WordPress Media Library & OG/Twitter metadata.
- **Compression:** WebP quality `85–90`, targeting `< 100 KB` where practical.
- **Social Compatibility:** `1280x720` (`16:9`) for Open Graph (`og:image`) and Twitter (`summary_large_image`).

## Script
- `scripts/lib/image-seo.mjs`
