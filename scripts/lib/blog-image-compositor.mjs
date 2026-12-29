import sharp from 'sharp';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const WIDTH = 1280;
const HEIGHT = 720;
const MARGIN = 64;

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxCharsPerLine, maxLines) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= maxCharsPerLine) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

/**
 * Composites a 1280x720 (16:9) WebP featured cover with:
 * - Vertically centered left text group
 * - +10% larger Montserrat ExtraBold 800 headline (51-66px)
 * - +15% larger supporting keywords (24px)
 * - +15% larger seamless radial-masked 3D illustration (736px)
 */
export async function compositeFeaturedImage({
  illustrationPath,
  outputPath,
  brand = 'TOOLVALUELAB.COM',
  headline = '',
  highlightLine = '',
  keywords = [],
}) {
  if (!illustrationPath || !existsSync(illustrationPath)) {
    throw new Error(`Illustration not found: ${illustrationPath}`);
  }

  mkdirSync(path.dirname(outputPath), { recursive: true });

  const headlineLen = headline.length;
  const fontSize = headlineLen > 46 ? 51 : headlineLen > 32 ? 58 : 66;
  const maxChars = headlineLen > 46 ? 22 : headlineLen > 32 ? 18 : 16;
  const mainLines = wrapLines(headline, maxChars, 3);

  const highlightFontSize = highlightLine.length > 26 ? 42 : 50;
  const highlightLines = wrapLines(highlightLine, 21, 2);

  const kwText = keywords.slice(0, 3).join('  •  ');
  const lineHeight = Math.round(fontSize * 1.14);
  const highlightLineHeight = Math.round(highlightFontSize * 1.14);

  // Calculate total left text group height to vertically center it cleanly
  const brandHeight = 38;
  const brandGap = 24;
  const mainHeight = mainLines.length * lineHeight;
  const highlightHeight = highlightLines.length * highlightLineHeight;
  const accentGap = 18;
  const accentHeight = 5;
  const kwGap = 42;
  const totalGroupHeight = brandHeight + brandGap + mainHeight + 8 + highlightHeight + accentGap + accentHeight + kwGap;

  const groupTop = Math.max(48, Math.round((HEIGHT - totalGroupHeight) / 2));
  const brandY = groupTop;
  const startY = brandY + brandHeight + brandGap + Math.round(fontSize * 0.78);
  const highlightStartY = startY + mainHeight + 8;
  const accentY = highlightStartY + highlightHeight - Math.round(highlightFontSize * 0.2) + accentGap;
  const kwY = accentY + accentHeight + kwGap;

  const mainTspans = mainLines
    .map((line, i) => `<tspan x="${MARGIN}" y="${startY + i * lineHeight}">${escapeXml(line)}</tspan>`)
    .join('');

  const highlightTspans = highlightLines
    .map((line, i) => `<tspan x="${MARGIN}" y="${highlightStartY + i * highlightLineHeight}">${escapeXml(line)}</tspan>`)
    .join('');

  const svgBase = `
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#061022"/>
      <stop offset="52%" stop-color="#0A1632"/>
      <stop offset="100%" stop-color="#081231"/>
    </linearGradient>
    <radialGradient id="ambientCyan" cx="75%" cy="48%" r="50%">
      <stop offset="0%" stop-color="#39DCFF" stop-opacity="0.28"/>
      <stop offset="55%" stop-color="#B292FF" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#061022" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgGrad)"/>
  <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#ambientCyan)"/>
</svg>`;

  const isNexilo = String(brand).toUpperCase().includes('NEXILO');
  const brandLogoCandidates = isNexilo
    ? [path.join(process.cwd(), 'public', 'brand', 'nexilolabs-icon.webp'), path.join(process.cwd(), 'public', 'brand', 'nexilolabs-icon.png')]
    : [path.join(process.cwd(), 'public', 'brand', 'icon.webp'), path.join(process.cwd(), 'public', 'brand', 'icon.png')];
  const brandLogoPath = brandLogoCandidates.find((p) => existsSync(p)) || null;

  const svgTextLayer = `
<svg width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="textGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#39DCFF"/>
      <stop offset="100%" stop-color="#B292FF"/>
    </linearGradient>
  </defs>

  <!-- ToolValueLab / NexiloLabs brand mark + wordmark -->
  ${brandLogoPath ? '' : `<rect x="${MARGIN}" y="${brandY}" width="26" height="26" rx="7" fill="url(#textGrad)"/>
  ${isNexilo
    ? `<path d="M${MARGIN + 8} ${brandY + 19}v-12l10 12v-12" fill="none" stroke="#061022" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M${MARGIN + 7} ${brandY + 9}h12M${MARGIN + 13} ${brandY + 9}v10" stroke="#061022" stroke-width="2.8" stroke-linecap="round"/>`}`}
  <text x="${MARGIN + 36}" y="${brandY + 19}" font-family="Montserrat, Arial, sans-serif" font-weight="800" font-size="18" letter-spacing="2.2" fill="#E1EAFF">${escapeXml(brand)}</text>

  <!-- ExtraBold 800 headline (+10% scale) -->
  <text font-family="Montserrat, Arial, sans-serif" font-weight="800" font-size="${fontSize}" fill="#FFFFFF">${mainTspans}</text>

  <!-- Gradient highlighted second line -->
  <text font-family="Montserrat, Arial, sans-serif" font-weight="800" font-size="${highlightFontSize}" fill="url(#textGrad)">${highlightTspans}</text>

  <!-- Cyan horizontal accent line -->
  <rect x="${MARGIN}" y="${accentY}" width="116" height="5" rx="2.5" fill="#39DCFF"/>

  <!-- Supporting keywords (+15% scale: 24px) -->
  <text x="${MARGIN}" y="${kwY}" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="24" fill="#E1EAFF" opacity="0.96">${escapeXml(kwText)}</text>
</svg>`;

  // +15% larger illustration (700px, fits cleanly within 720px height) with seamless radial feathered alpha mask
  const artSize = 700;
  const seamlessMask = Buffer.from(
    `<svg width="${artSize}" height="${artSize}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="feather" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
          <stop offset="56%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="82%" stop-color="#ffffff" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="${artSize}" height="${artSize}" fill="url(#feather)"/>
    </svg>`
  );

  const artBuffer = await sharp(illustrationPath)
    .resize(artSize, artSize, { fit: 'cover' })
    .composite([{ input: seamlessMask, blend: 'dest-in' }])
    .png()
    .toBuffer();

  const artLeft = WIDTH - artSize + 60;
  const artTop = Math.round((HEIGHT - artSize) / 2);

  const layers = [
    { input: artBuffer, left: artLeft, top: artTop },
    { input: Buffer.from(svgTextLayer), left: 0, top: 0 },
  ];
  if (brandLogoPath) {
    const logoMask = Buffer.from('<svg width="28" height="28"><rect x="0" y="0" width="28" height="28" rx="7" fill="#fff"/></svg>');
    const logoBuf = await sharp(brandLogoPath)
      .resize(28, 28, { fit: 'cover' })
      .ensureAlpha()
      .composite([{ input: logoMask, blend: 'dest-in' }])
      .png()
      .toBuffer();
    layers.push({ input: logoBuf, left: MARGIN, top: brandY - 1 });
  }

  let quality = 88;
  let finalBuffer = await sharp(Buffer.from(svgBase))
    .composite(layers)
    .webp({ quality })
    .toBuffer();

  if (finalBuffer.length > 100 * 1024) {
    quality = 82;
    finalBuffer = await sharp(Buffer.from(svgBase))
      .composite(layers)
      .webp({ quality })
      .toBuffer();
  }

  await sharp(finalBuffer).toFile(outputPath);

  return {
    outputPath,
    bytes: finalBuffer.length,
    quality,
    width: WIDTH,
    height: HEIGHT,
  };
}
