---
name: github-image-deployer
description: Deploys optimized WebP covers to Avi-2024/blog-website (toolvaluelab.com), updates src/lib/content.ts editorialCovers, runs build/lint, and verifies live Vercel deployment.
---

# GitHub Image Deployer

## Workflow
1. Save generated WebP cover to `public/covers/<slug>.webp`.
2. Update `editorialCovers` mapping and ALT text in `src/lib/content.ts` (preserving all existing CMS functionality).
3. Run `npm run build` and `npm run lint` to verify zero errors.
4. Commit only relevant changes (`public/covers/<slug>.webp`, `src/lib/content.ts`, `editorial/blog-images-history.json`) and push to `origin/main` when authorized.
5. Verify live image URL (`HTTP 200`) on `https://toolvaluelab.com/covers/<slug>.webp`.
