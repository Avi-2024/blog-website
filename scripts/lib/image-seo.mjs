/**
 * Image SEO Optimizer
 * Generates SEO-friendly filenames, natural descriptive ALT text, and media titles.
 */

export function toSeoFilename(slug) {
  const clean = String(slug || 'featured-image')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
  return `${clean || 'featured-image'}.webp`;
}

export function buildImageSeo({ slug, title, keywords = [], visualSubject = '', site = 'toolvaluelab' }) {
  const cleanTitle = String(title || '').replace(/\s+/g, ' ').trim();
  const siteLabel = site === 'nexilolabs' ? 'NexiloLabs' : 'ToolValueLab';
  const subject = visualSubject
    ? visualSubject.trim()
    : '3D glass and metallic technology editorial illustration';

  const kwText = keywords.slice(0, 2).filter(Boolean).join(', ');
  const altText = kwText
    ? `${subject} representing ${cleanTitle} (${kwText}) — ${siteLabel}`
    : `${subject} for ${cleanTitle} — ${siteLabel}`;

  return {
    filename: toSeoFilename(slug),
    altText: altText.slice(0, 180),
    mediaTitle: `${cleanTitle} | ${siteLabel}`.slice(0, 140),
  };
}
