import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { compositeFeaturedImage } from './lib/blog-image-compositor.mjs';
import { buildImageSeo } from './lib/image-seo.mjs';

const ROOT = process.cwd();
const HISTORY_PATH = path.join(ROOT, 'editorial', 'blog-images-history.json');
const PREVIEW_DIR = path.join(ROOT, 'editorial', 'previews');
const COVERS_DIR = path.join(ROOT, 'public', 'covers');

function loadHistory() {
  if (!existsSync(HISTORY_PATH)) return [];
  try {
    return JSON.parse(readFileSync(HISTORY_PATH, 'utf8'));
  } catch {
    return [];
  }
}

function saveHistory(records) {
  mkdirSync(path.dirname(HISTORY_PATH), { recursive: true });
  writeFileSync(HISTORY_PATH, JSON.stringify(records, null, 2) + '\n', 'utf8');
}

export function isAlreadyProcessed(history, website, slug) {
  return history.some((r) => r.website === website && r.slug === slug && r.publicationStatus === 'published');
}

async function auditToolValueLab(history) {
  const editorialDir = path.join(ROOT, 'editorial');
  const files = readdirSync(editorialDir).filter((f) => f.endsWith('.json') && !f.includes('history') && !f.includes('schedule'));
  const missing = [];
  const present = [];

  for (const file of files) {
    const slug = file.replace(/\.json$/, '');
    const coverPath = path.join(COVERS_DIR, `${slug}.webp`);
    if (existsSync(coverPath)) {
      present.push(slug);
    } else if (!isAlreadyProcessed(history, 'toolvaluelab.com', slug)) {
      missing.push(slug);
    }
  }
  return { total: files.length, present: present.length, missing };
}

async function auditNexiloLabs() {
  const baseUrl = (process.env.WP_BASE_URL || 'https://nexilolabs.com').replace(/\/$/, '');
  const user = process.env.WP_USERNAME;
  const pass = process.env.WP_APP_PASSWORD;

  const headers = {};
  if (user && pass) {
    headers.Authorization = `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`;
  }

  const res = await fetch(`${baseUrl}/wp-json/wp/v2/posts?per_page=50&status=publish&_embed=1`, { headers });
  if (!res.ok) {
    return { error: `WP REST API HTTP ${res.status}`, authConfigured: Boolean(user && pass) };
  }
  const posts = await res.json();
  const missing = [];
  const optimized = [];

  for (const p of posts) {
    const media = p._embedded?.['wp:featuredmedia']?.[0];
    const src = media?.source_url || '';
    if (!src || !src.endsWith('.webp')) {
      missing.push({ id: p.id, slug: p.slug, title: p.title?.rendered, currentImage: src || null });
    } else {
      optimized.push({ id: p.id, slug: p.slug, currentImage: src });
    }
  }
  return { total: posts.length, optimized: optimized.length, missing, authConfigured: Boolean(user && pass) };
}

export async function publishToWordPress({ postId, slug, title, webpPath, altText, mediaTitle }) {
  const baseUrl = (process.env.WP_BASE_URL || 'https://nexilolabs.com').replace(/\/$/, '');
  const user = process.env.WP_USERNAME;
  const pass = process.env.WP_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error('WP_USERNAME and WP_APP_PASSWORD are required for WordPress publishing.');
  }
  const auth = `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`;
  const filename = path.basename(webpPath);
  const buffer = readFileSync(webpPath);

  const uploadRes = await fetch(`${baseUrl}/wp-json/wp/v2/media`, {
    method: 'POST',
    headers: {
      Authorization: auth,
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Type': 'image/webp',
    },
    body: buffer,
  });
  if (!uploadRes.ok) {
    throw new Error(`WP media upload failed: HTTP ${uploadRes.status}`);
  }
  const media = await uploadRes.json();

  await fetch(`${baseUrl}/wp-json/wp/v2/media/${media.id}`, {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ alt_text: altText, title: mediaTitle }),
  });

  const postRes = await fetch(`${baseUrl}/wp-json/wp/v2/posts/${postId}`, {
    method: 'POST',
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ featured_media: media.id }),
  });
  if (!postRes.ok) {
    throw new Error(`WP post update failed: HTTP ${postRes.status}`);
  }

  return { mediaId: media.id, sourceUrl: media.source_url, slug, title };
}

export async function generatePreviewCover({
  website,
  slug,
  title,
  highlightLine,
  keywords,
  illustrationPath,
  visualSubject,
  previewOnly = true,
}) {
  const seo = buildImageSeo({ slug, title, keywords, visualSubject, site: website.includes('nexilo') ? 'nexilolabs' : 'toolvaluelab' });
  const outDir = previewOnly ? PREVIEW_DIR : COVERS_DIR;
  const outputPath = path.join(outDir, seo.filename);

  const result = await compositeFeaturedImage({
    illustrationPath,
    outputPath,
    brand: website.includes('nexilo') ? 'NEXILOLABS.COM' : 'TOOLVALUELAB.COM',
    headline: title,
    highlightLine,
    keywords,
  });

  const history = loadHistory();
  history.push({
    website,
    postId: null,
    slug,
    filename: seo.filename,
    altText: seo.altText,
    mediaTitle: seo.mediaTitle,
    previousFeaturedImage: null,
    newFeaturedImage: outputPath,
    bytes: result.bytes,
    processingDate: new Date().toISOString(),
    publicationStatus: previewOnly ? 'preview' : 'staged',
    verificationStatus: 'local-verified',
  });
  saveHistory(history);

  return { ...result, ...seo };
}

const cmd = process.argv[2] || 'audit';
if (process.argv[1]?.endsWith('blog-images.mjs')) {
  const history = loadHistory();
  if (cmd === 'audit') {
    const [tvl, wp] = await Promise.all([auditToolValueLab(history), auditNexiloLabs()]);
    console.log(JSON.stringify({ toolvaluelab: tvl, nexilolabs: wp, historyCount: history.length }, null, 2));
  } else if (cmd === 'toolvaluelab') {
    console.log(JSON.stringify(await auditToolValueLab(history), null, 2));
  } else if (cmd === 'nexilolabs') {
    console.log(JSON.stringify(await auditNexiloLabs(), null, 2));
  } else if (cmd === 'preview' || cmd === 'new' || cmd === 'publish') {
    console.log(`Command "/blog-images ${cmd}" ready. History entries: ${history.length}`);
  } else {
    console.error(`Unknown subcommand: ${cmd}. Use: audit | new | nexilolabs | toolvaluelab | preview | publish`);
    process.exit(1);
  }
}
