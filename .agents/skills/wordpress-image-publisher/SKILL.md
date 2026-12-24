---
name: wordpress-image-publisher
description: Audits and publishes optimized WebP featured images to nexilolabs.com via authenticated WordPress REST API without overwriting existing optimized media.
---

# WordPress Image Publisher

## Workflow
1. Authenticate with `WP_BASE_URL`, `WP_USERNAME`, `WP_APP_PASSWORD` from environment variables.
2. Fetch published posts via `/wp-json/wp/v2/posts?status=publish&_embed=1`.
3. Detect missing or unoptimized featured images (skip posts already recorded in `editorial/blog-images-history.json` or already using optimized WebP).
4. Upload WebP to `/wp-json/wp/v2/media` with `alt_text` and `title`.
5. Assign `featured_media` on the post without modifying article content.
6. Preserve previous media/attachment IDs in history; never delete original media.
