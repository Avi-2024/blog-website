import sharp from 'sharp';

export interface StoryTheme {
  id: string;
  bgStart: string;
  bgEnd: string;
  accent: string;
  accentSecondary: string;
  badgeBg: string;
  badgeBorder: string;
}

const THEMES: Record<string, StoryTheme> = {
  'ai-tools': {
    id: 'ai-tools',
    bgStart: '#0b1026',
    bgEnd: '#1a1540',
    accent: '#38bdf8',
    accentSecondary: '#a855f7',
    badgeBg: 'rgba(56, 189, 248, 0.16)',
    badgeBorder: 'rgba(56, 189, 248, 0.5)',
  },
  'software-reviews': {
    id: 'software-reviews',
    bgStart: '#101828',
    bgEnd: '#251731',
    accent: '#ff4568',
    accentSecondary: '#f59e0b',
    badgeBg: 'rgba(255, 69, 104, 0.18)',
    badgeBorder: 'rgba(255, 69, 104, 0.55)',
  },
  'business-software': {
    id: 'business-software',
    bgStart: '#071d1f',
    bgEnd: '#0f2d38',
    accent: '#34d399',
    accentSecondary: '#38bdf8',
    badgeBg: 'rgba(52, 211, 153, 0.16)',
    badgeBorder: 'rgba(52, 211, 153, 0.5)',
  },
  'cloud-hosting': {
    id: 'cloud-hosting',
    bgStart: '#091428',
    bgEnd: '#162749',
    accent: '#60a5fa',
    accentSecondary: '#22d3ee',
    badgeBg: 'rgba(96, 165, 250, 0.18)',
    badgeBorder: 'rgba(96, 165, 250, 0.52)',
  },
};

export const STORY_MEDIA_VARIANTS = [
  'poster',
  'square',
  'landscape',
  'slide-1',
  'slide-2',
  'slide-3',
  'slide-4',
  'slide-5',
  'slide-6',
] as const;

export type StoryMediaVariant = (typeof STORY_MEDIA_VARIANTS)[number];

const VARIANT_DIMENSIONS: Record<StoryMediaVariant, { width: number; height: number; motifIndex: number }> = {
  poster: { width: 720, height: 960, motifIndex: 0 },
  square: { width: 720, height: 720, motifIndex: 0 },
  landscape: { width: 960, height: 720, motifIndex: 0 },
  'slide-1': { width: 720, height: 1280, motifIndex: 0 },
  'slide-2': { width: 720, height: 1280, motifIndex: 1 },
  'slide-3': { width: 720, height: 1280, motifIndex: 2 },
  'slide-4': { width: 720, height: 1280, motifIndex: 3 },
  'slide-5': { width: 720, height: 1280, motifIndex: 4 },
  'slide-6': { width: 720, height: 1280, motifIndex: 5 },
};

export function isStoryMediaVariant(value: string): value is StoryMediaVariant {
  return Object.prototype.hasOwnProperty.call(VARIANT_DIMENSIONS, value);
}

export function resolveStoryTheme(categorySlug?: string): StoryTheme {
  if (categorySlug && Object.prototype.hasOwnProperty.call(THEMES, categorySlug)) {
    return THEMES[categorySlug];
  }
  return THEMES['software-reviews'];
}

function hashSlug(slug: string): number {
  let hash = 2166136261;
  for (let i = 0; i < slug.length; i += 1) {
    hash ^= slug.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function buildMotifSvg(motifIndex: number, w: number, h: number, theme: StoryTheme, seed: number): string {
  const cx = Math.round(w * (0.45 + ((seed % 20) - 10) / 100));
  const cy = Math.round(h * 0.34);

  switch (motifIndex) {
    case 1: {
      // Comparison pillars & baseline horizon
      const barBaseY = Math.round(h * 0.62);
      return `
        <g opacity="0.28">
          <rect x="${Math.round(w * 0.14)}" y="${barBaseY - 220}" width="110" height="220" rx="18" fill="${theme.accent}" fill-opacity="0.35" stroke="${theme.accent}" stroke-width="2"/>
          <rect x="${Math.round(w * 0.42)}" y="${barBaseY - 310}" width="110" height="310" rx="18" fill="${theme.accentSecondary}" fill-opacity="0.4" stroke="${theme.accentSecondary}" stroke-width="2"/>
          <rect x="${Math.round(w * 0.7)}" y="${barBaseY - 170}" width="110" height="170" rx="18" fill="${theme.accent}" fill-opacity="0.25" stroke="${theme.accent}" stroke-width="2"/>
          <line x1="60" y1="${barBaseY}" x2="${w - 60}" y2="${barBaseY}" stroke="${theme.accent}" stroke-width="2" stroke-opacity="0.5"/>
        </g>`;
    }
    case 2: {
      // Network nodes & workflow edges
      return `
        <g opacity="0.34" stroke="${theme.accent}" stroke-width="2.5" fill="none">
          <path d="M120 ${Math.round(h * 0.25)} Q ${Math.round(w * 0.5)} ${Math.round(h * 0.15)} ${w - 110} ${Math.round(h * 0.32)}"/>
          <path d="M120 ${Math.round(h * 0.25)} Q ${Math.round(w * 0.35)} ${Math.round(h * 0.48)} ${Math.round(w * 0.52)} ${Math.round(h * 0.44)}"/>
          <path d="M${Math.round(w * 0.52)} ${Math.round(h * 0.44)} Q ${Math.round(w * 0.72)} ${Math.round(h * 0.39)} ${w - 110} ${Math.round(h * 0.32)}" stroke="${theme.accentSecondary}"/>
          <circle cx="120" cy="${Math.round(h * 0.25)}" r="16" fill="${theme.accent}"/>
          <circle cx="${Math.round(w * 0.52)}" cy="${Math.round(h * 0.44)}" r="22" fill="${theme.accentSecondary}"/>
          <circle cx="${w - 110}" cy="${Math.round(h * 0.32)}" r="16" fill="${theme.accent}"/>
        </g>`;
    }
    case 3: {
      // Architectural prism layers
      return `
        <g opacity="0.26">
          <polygon points="${cx},${Math.round(h * 0.16)} ${w - 90},${Math.round(h * 0.36)} ${cx},${Math.round(h * 0.56)} 90,${Math.round(h * 0.36)}" fill="${theme.accent}" fill-opacity="0.2" stroke="${theme.accent}" stroke-width="2"/>
          <polygon points="${cx},${Math.round(h * 0.24)} ${w - 130},${Math.round(h * 0.42)} ${cx},${Math.round(h * 0.6)} 130,${Math.round(h * 0.42)}" fill="${theme.accentSecondary}" fill-opacity="0.22" stroke="${theme.accentSecondary}" stroke-width="2"/>
        </g>`;
    }
    case 4: {
      // Stacked metric card silhouettes
      return `
        <g opacity="0.24">
          <rect x="88" y="${Math.round(h * 0.2)}" width="${w - 176}" height="120" rx="22" fill="${theme.accent}" fill-opacity="0.2" stroke="${theme.accent}" stroke-width="2"/>
          <rect x="120" y="${Math.round(h * 0.33)}" width="${w - 208}" height="120" rx="22" fill="${theme.accentSecondary}" fill-opacity="0.22" stroke="${theme.accentSecondary}" stroke-width="2"/>
          <rect x="88" y="${Math.round(h * 0.46)}" width="${w - 176}" height="120" rx="22" fill="${theme.accent}" fill-opacity="0.16" stroke="${theme.accent}" stroke-width="2"/>
        </g>`;
    }
    case 5: {
      // Beacon finale rings
      return `
        <g opacity="0.32" fill="none">
          <circle cx="${Math.round(w / 2)}" cy="${Math.round(h * 0.36)}" r="240" stroke="${theme.accentSecondary}" stroke-width="2" stroke-dasharray="10 12"/>
          <circle cx="${Math.round(w / 2)}" cy="${Math.round(h * 0.36)}" r="165" stroke="${theme.accent}" stroke-width="3"/>
          <circle cx="${Math.round(w / 2)}" cy="${Math.round(h * 0.36)}" r="85" fill="${theme.accent}" fill-opacity="0.24" stroke="${theme.accentSecondary}" stroke-width="2"/>
        </g>`;
    }
    default: {
      // Orbital emblem (text-free for Google Discover poster thumbnails & covers)
      const r1 = Math.round(Math.min(w, h) * 0.31);
      const r2 = Math.round(Math.min(w, h) * 0.21);
      return `
        <g opacity="0.32" fill="none">
          <circle cx="${cx}" cy="${cy}" r="${r1}" stroke="${theme.accent}" stroke-width="2"/>
          <circle cx="${cx}" cy="${cy}" r="${r2}" stroke="${theme.accentSecondary}" stroke-width="2.5" stroke-dasharray="12 10"/>
          <circle cx="${cx}" cy="${cy}" r="12" fill="${theme.accent}"/>
        </g>`;
    }
  }
}

export function buildStoryPlateSvg(slug: string, categorySlug: string | undefined, variant: StoryMediaVariant): {
  svg: string;
  width: number;
  height: number;
} {
  const { width, height, motifIndex } = VARIANT_DIMENSIONS[variant];
  const theme = resolveStoryTheme(categorySlug);
  const seed = hashSlug(`${slug}:${variant}`);
  const orbX1 = Math.round(width * (0.2 + (seed % 50) / 100));
  const orbY1 = Math.round(height * (0.18 + ((seed >> 4) % 30) / 100));
  const orbX2 = Math.round(width * (0.8 - ((seed >> 8) % 40) / 100));
  const orbY2 = Math.round(height * (0.72 + ((seed >> 12) % 20) / 100));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${theme.bgStart}"/>
      <stop offset="100%" stop-color="${theme.bgEnd}"/>
    </linearGradient>
    <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${theme.accent}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${theme.accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${theme.accentSecondary}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${theme.accentSecondary}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)"/>
  <rect width="${width}" height="${height}" fill="url(#grid)"/>
  <circle cx="${orbX1}" cy="${orbY1}" r="${Math.round(width * 0.58)}" fill="url(#glow1)"/>
  <circle cx="${orbX2}" cy="${orbY2}" r="${Math.round(width * 0.52)}" fill="url(#glow2)"/>
  ${buildMotifSvg(motifIndex, width, height, theme, seed)}
</svg>`;

  return { svg, width, height };
}

export async function renderStoryPlateJpeg(
  slug: string,
  categorySlug: string | undefined,
  variant: StoryMediaVariant
): Promise<Buffer> {
  const { svg } = buildStoryPlateSvg(slug, categorySlug, variant);
  return sharp(Buffer.from(svg)).jpeg({ quality: 86 }).toBuffer();
}
