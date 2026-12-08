import { readFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

export interface StoryTheme {
  id: string;
  accent: string;
  accentSecondary: string;
}

const THEMES: Record<string, StoryTheme> = {
  'ai-tools': { id: 'ai-tools', accent: '#38bdf8', accentSecondary: '#818cf8' },
  'software-reviews': { id: 'software-reviews', accent: '#ff3b6b', accentSecondary: '#f59e0b' },
  'business-software': { id: 'business-software', accent: '#10b981', accentSecondary: '#38bdf8' },
  'cloud-hosting': { id: 'cloud-hosting', accent: '#60a5fa', accentSecondary: '#22d3ee' },
};

const ALL_DARK_PHOTOS = [
  'dark-ide.jpg',
  'dev-monitors.jpg',
  'analytics-dash.jpg',
  'server-cables.jpg',
  'cloud-3d.jpg',
  'office-coder.jpg',
  'team-collab.jpg',
] as const;

const BRIGHT_LIGHT_PHOTOS = [
  'laptop-code.jpg',
  'minimal-desk.jpg',
  'server-aisle.jpg',
] as const;

const CATEGORY_POOLS: Record<string, readonly string[]> = {
  'ai-tools': ['dark-ide.jpg', 'dev-monitors.jpg', 'office-coder.jpg', 'cloud-3d.jpg'],
  'software-reviews': ['analytics-dash.jpg', 'laptop-code.jpg', 'dev-monitors.jpg', 'team-collab.jpg'],
  'business-software': ['team-collab.jpg', 'office-coder.jpg', 'analytics-dash.jpg', 'minimal-desk.jpg'],
  'cloud-hosting': ['server-cables.jpg', 'cloud-3d.jpg', 'server-aisle.jpg', 'dark-ide.jpg'],
};

const KEYWORD_HERO_HINTS: Array<{ pattern: RegExp; file: string }> = [
  { pattern: /analytics|posthog|plausible|umami|zoho/i, file: 'analytics-dash.jpg' },
  { pattern: /cloudflare|r2|s3|vercel|render|pgvector|pinecone|qdrant|supabase|firebase|hosting/i, file: 'server-cables.jpg' },
  { pattern: /cursor|copilot|windsurf|codex|deepseek|lovable|bolt|nextjs/i, file: 'dark-ide.jpg' },
  { pattern: /cloud|compression|image|cloudinary/i, file: 'cloud-3d.jpg' },
  { pattern: /notion|hubspot|crm|asana|clickup|trello|mailchimp|n8n|zapier/i, file: 'office-coder.jpg' },
];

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

const VARIANT_DIMENSIONS: Record<StoryMediaVariant, { width: number; height: number; slotIndex: number }> = {
  poster: { width: 720, height: 960, slotIndex: 0 },
  square: { width: 720, height: 720, slotIndex: 0 },
  landscape: { width: 960, height: 720, slotIndex: 0 },
  'slide-1': { width: 720, height: 1280, slotIndex: 0 },
  'slide-2': { width: 720, height: 1280, slotIndex: 1 },
  'slide-3': { width: 720, height: 1280, slotIndex: 2 },
  'slide-4': { width: 720, height: 1280, slotIndex: 3 },
  'slide-5': { width: 720, height: 1280, slotIndex: 4 },
  'slide-6': { width: 720, height: 1280, slotIndex: 5 },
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

export function pickStoryPhotoFilename(
  slug: string,
  categorySlug: string | undefined,
  variant: StoryMediaVariant
): string {
  const seed = hashSlug(slug);
  const { slotIndex } = VARIANT_DIMENSIONS[variant];

  // Slide 4 is the bright editorial contrast slide; always pair with crisp bright workspace/datacenter photography
  if (slotIndex === 3) {
    return BRIGHT_LIGHT_PHOTOS[seed % BRIGHT_LIGHT_PHOTOS.length];
  }

  const matchedHint = KEYWORD_HERO_HINTS.find(h => h.pattern.test(slug));
  const pool = (categorySlug && CATEGORY_POOLS[categorySlug]) || CATEGORY_POOLS['software-reviews'];
  const coverPhoto = matchedHint ? matchedHint.file : pool[seed % pool.length];

  if (slotIndex === 0) return coverPhoto;

  const sequencePool = [...new Set([...pool, ...ALL_DARK_PHOTOS])].filter(f => f !== coverPhoto);
  return sequencePool[(seed + slotIndex) % sequencePool.length];
}

export async function renderStoryPlateJpeg(
  slug: string,
  categorySlug: string | undefined,
  variant: StoryMediaVariant
): Promise<Buffer> {
  const { width, height } = VARIANT_DIMENSIONS[variant];
  const fileName = pickStoryPhotoFilename(slug, categorySlug, variant);
  const filePath = path.join(process.cwd(), 'public', 'story-photos', fileName);
  const rawBytes = await readFile(filePath);

  if (width === 720 && height === 1280) {
    return rawBytes;
  }

  return sharp(rawBytes)
    .resize(width, height, { fit: 'cover', position: 'center' })
    .jpeg({ quality: 84, progressive: true })
    .toBuffer();
}
