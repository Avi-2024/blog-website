---
name: featured-image-designer
description: Composites 1280x720 (16:9) WebP featured images using Node.js, Sharp, and SVG with exact ToolValueLab / NexiloLabs dark-navy & cyan-violet editorial typography.
---

# Featured Image Designer

## Exact Design System
- **Canvas:** `1280 x 720` pixels (`16:9`), WebP (`quality: 86`, target `< 100 KB`)
- **Background:** `#061022` -> `#0A1632` -> `#081231`
- **Gradient Typography:** `#39DCFF` to `#B292FF`
- **Primary Text:** `#FFFFFF` | **Secondary Text:** `#E1EAFF`
- **Font:** `Montserrat ExtraBold` (`weight: 800`), `51px–66px` headline & `24px` supporting keywords for mobile readability
- **Layout:**
  - `64px` safe margin, vertically centered left text group (no excessive bottom whitespace)
  - ~55% left text column, ~45% right seamless 3D illustration (`736px`)
  - **Seamless Blending:** No square box or rounded border — uses a feathered radial alpha mask so the 3D artwork melts directly into the dark navy canvas with cinematic cyan/violet ambient glow
  - **Topic-Specific 3D Objects:** Never use generic cubes; every article must use meaningful 3D objects matching its topic (e.g., shopping bag, AI chip, cart & rising graph for e-commerce)
  - Original ToolValueLab / NexiloLabs branding at top left
  - ExtraBold article headline on left + gradient-highlighted second line
  - Cyan horizontal accent line
  - Supporting keywords below headline
- **Auto-scaling:** Dynamically scales headline font size so text never overflows the 55% column.

## Script
- `scripts/lib/blog-image-compositor.mjs`
