import { authorOf, categoriesOf, type WPPost } from '@/lib/content';
import { prepareArticleHtml, publishedDate, stripHtml } from '@/lib/editorial';
import { SITE_NAME, SITE_URL } from '@/lib/site';
import { resolveStoryTheme } from '@/lib/story-media';

export interface StoryComparisonItem {
  name: string;
  primaryMetric: string;
  highlight: string;
}

export interface StorySlide {
  id: string;
  kind: 'cover' | 'matrix' | 'insight' | 'finale';
  eyebrow: string;
  heading: string;
  summary: string;
  items?: StoryComparisonItem[];
  bullets?: string[];
  imageUrl: string;
  imageAlt: string;
}

export interface WebStoryData {
  slug: string;
  themeId: string;
  categoryLabel: string;
  title: string;
  description: string;
  authorName: string;
  publishedLabel: string;
  datePublishedIso: string;
  dateModifiedIso: string;
  storyUrl: string;
  articleUrl: string;
  publisherLogoUrl: string;
  posterPortraitUrl: string;
  posterSquareUrl: string;
  posterLandscapeUrl: string;
  slides: StorySlide[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function clampStoryText(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, Math.max(0, maxLen - 1));
  const splitMidWord = clean[cut.length] !== undefined && clean[cut.length] !== ' ';
  const lastSpace = cut.lastIndexOf(' ');
  const trimmed = (splitMidWord && lastSpace > maxLen * 0.45 ? cut.slice(0, lastSpace) : cut).replace(/[,:;.\-]+$/, '');
  return `${trimmed}…`;
}

function extractTableComparison(html: string): StoryComparisonItem[] {
  const tableMatch = html.match(/<table[\s\S]*?<\/table>/i);
  if (!tableMatch) return [];

  const bodyMatch = tableMatch[0].match(/<tbody[\s\S]*?<\/tbody>/i);
  const rowSource = bodyMatch ? bodyMatch[0] : tableMatch[0];
  const rows = [...rowSource.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];

  const items: StoryComparisonItem[] = [];
  for (const row of rows) {
    const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(c => stripHtml(c[1]));
    if (cells.length < 2) continue;
    // Skip pure header rows if tbody was absent
    if (row[1].includes('<th') && items.length === 0 && !row[1].includes('<td')) continue;

    const name = clampStoryText(cells[0], 34);
    const second = clampStoryText(cells[1], 56);
    const third = cells[2] ? clampStoryText(cells[2], 64) : '';
    const fourth = cells[3] ? clampStoryText(cells[3], 76) : '';
    const primaryMetric = third || second;
    const highlight = fourth || (third ? second : '');

    if (name && primaryMetric) {
      items.push({ name, primaryMetric, highlight });
    }
    if (items.length >= 3) break;
  }
  return items;
}

function extractSectionInsights(html: string): Array<{ heading: string; summary: string; bullets: string[] }> {
  const sections: Array<{ heading: string; summary: string; bullets: string[] }> = [];
  const h2Matches = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)];

  for (let i = 0; i < h2Matches.length; i += 1) {
    const heading = stripHtml(h2Matches[i][1]);
    if (!heading || /^(sources|references|related)/i.test(heading)) continue;

    const start = (h2Matches[i].index ?? 0) + h2Matches[i][0].length;
    const end = i + 1 < h2Matches.length ? h2Matches[i + 1].index ?? html.length : html.length;
    const chunk = html.slice(start, end);

    const paragraphs = [...chunk.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map(m => stripHtml(m[1]))
      .filter(p => p.length > 25);

    const bullets = [...chunk.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
      .map(m => clampStoryText(stripHtml(m[1]), 115))
      .filter(Boolean)
      .slice(0, 2);

    const leadSummary = paragraphs[0]
      ? clampStoryText(paragraphs[0], 165)
      : bullets[0] || '';

    if (leadSummary) {
      sections.push({
        heading: clampStoryText(heading.replace(/^\d+\.\s*/, ''), 58),
        summary: leadSummary,
        bullets,
      });
    }
  }

  return sections;
}

function ensureIsoUtc(dateString: string): string {
  if (!dateString) return new Date().toISOString();
  if (/Z$|[+-]\d{2}:\d{2}$/.test(dateString)) return new Date(dateString).toISOString();
  return new Date(`${dateString}Z`).toISOString();
}

export function buildWebStory(post: WPPost): WebStoryData {
  const primaryCategory = categoriesOf(post)[0];
  const theme = resolveStoryTheme(primaryCategory?.slug);
  const categoryLabel = clampStoryText(stripHtml(primaryCategory?.name || 'Software Benchmarks'), 28);
  const fullTitle = stripHtml(post.title.rendered);
  const storyTitle = clampStoryText(fullTitle, 90);
  const description = clampStoryText(stripHtml(post.nexilo_seo?.description || post.excerpt.rendered || fullTitle), 175);
  const author = authorOf(post);
  const { html, faqs } = prepareArticleHtml(post.content.rendered);

  const mediaBase = `${SITE_URL}/story-media/${encodeURIComponent(post.slug)}`;
  const storyUrl = `${SITE_URL}/stories/${encodeURIComponent(post.slug)}/`;
  const articleUrl = `${SITE_URL}/${encodeURIComponent(post.slug)}/`;

  const comparisonItems = extractTableComparison(html);
  const sections = extractSectionInsights(html);
  const slides: StorySlide[] = [];

  // Slide 1: Cover
  slides.push({
    id: 'cover',
    kind: 'cover',
    eyebrow: categoryLabel,
    heading: storyTitle,
    summary: clampStoryText(description, 140),
    imageUrl: `${mediaBase}/slide-1/`,
    imageAlt: `${storyTitle} visual summary cover`,
  });

  // Slide 2: Matrix table snapshot OR first section insight
  if (comparisonItems.length >= 2) {
    slides.push({
      id: 'comparison-snapshot',
      kind: 'matrix',
      eyebrow: 'SIDE-BY-SIDE SNAPSHOT',
      heading: 'Pricing & Core Trade-Offs',
      summary: 'Key numbers verified against 2026 published tier documentation.',
      items: comparisonItems,
      imageUrl: `${mediaBase}/slide-2/`,
      imageAlt: `${storyTitle} comparison matrix`,
    });
  } else if (sections[0]) {
    slides.push({
      id: 'insight-1',
      kind: 'insight',
      eyebrow: 'KEY BENCHMARK #1',
      heading: sections[0].heading,
      summary: sections[0].summary,
      bullets: sections[0].bullets,
      imageUrl: `${mediaBase}/slide-2/`,
      imageAlt: `${sections[0].heading} breakdown`,
    });
  }

  // Slides 3–5: High-signal insights / checklist / FAQs (always target 6 total slides)
  const insightPool: Array<{ eyebrow: string; heading: string; summary: string; bullets?: string[] }> = [];
  const startSectionIdx = comparisonItems.length >= 2 ? 0 : 1;

  for (let i = startSectionIdx; i < sections.length; i += 1) {
    const s = sections[i];
    if (/frequently asked questions|\bfaq\b/i.test(s.heading)) continue;
    insightPool.push({
      eyebrow: `KEY TAKEAWAY #${insightPool.length + 1}`,
      heading: s.heading,
      summary: s.summary,
      bullets: s.bullets,
    });
  }

  for (const faq of faqs) {
    insightPool.push({
      eyebrow: 'BUYER FAQ',
      heading: clampStoryText(faq.question, 62),
      summary: clampStoryText(faq.answer, 175),
    });
  }

  // Ensure at least 3 middle insight slides even for concise briefs
  const rawParagraphs = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map(m => stripHtml(m[1]))
    .filter(p => p.length > 40);

  let pIdx = 0;
  while (insightPool.length < 3 && pIdx < rawParagraphs.length) {
    insightPool.push({
      eyebrow: `HIGHLIGHT #${insightPool.length + 1}`,
      heading: storyTitle,
      summary: clampStoryText(rawParagraphs[pIdx], 170),
    });
    pIdx += 1;
  }

  for (let slot = 0; slot < 3; slot += 1) {
    const pick = insightPool[slot] || {
      eyebrow: `TAKEAWAY #${slot + 1}`,
      heading: categoryLabel,
      summary: clampStoryText(description, 165),
    };
    slides.push({
      id: `takeaway-${slot + 1}`,
      kind: 'insight',
      eyebrow: pick.eyebrow,
      heading: pick.heading,
      summary: pick.summary,
      bullets: pick.bullets,
      imageUrl: `${mediaBase}/slide-${slot + 3}/`,
      imageAlt: `${pick.heading} visual slide`,
    });
  }

  // Slide 6: Final Verdict + Outlink CTA
  slides.push({
    id: 'full-guide-verdict',
    kind: 'finale',
    eyebrow: 'BOTTOM LINE VERDICT',
    heading: 'Ready to Compare Full Details?',
    summary: clampStoryText(
      faqs[0]?.answer || sections[0]?.summary || description,
      165
    ),
    bullets: [
      'Complete tier calculators & migration trade-offs',
      'Copy-ready implementation checklists & FAQs',
    ],
    imageUrl: `${mediaBase}/slide-6/`,
    imageAlt: `${storyTitle} full guide summary`,
  });

  return {
    slug: post.slug,
    themeId: theme.id,
    categoryLabel,
    title: storyTitle,
    description,
    authorName: author.name || SITE_NAME,
    publishedLabel: publishedDate(post.date),
    datePublishedIso: ensureIsoUtc(post.date_gmt || post.date),
    dateModifiedIso: ensureIsoUtc(post.modified_gmt || post.modified),
    storyUrl,
    articleUrl,
    publisherLogoUrl: `${SITE_URL}/brand/story-logo.png`,
    posterPortraitUrl: `${mediaBase}/poster/`,
    posterSquareUrl: `${mediaBase}/square/`,
    posterLandscapeUrl: `${mediaBase}/landscape/`,
    slides,
  };
}

function renderSlideBody(slide: StorySlide, story: WebStoryData, isLast: boolean): string {
  const bulletsMarkup = slide.bullets?.length
    ? `<ul class="bullet-list">${slide.bullets
        .map(b => `<li>${escapeHtml(b)}</li>`)
        .join('')}</ul>`
    : '';

  let centerMarkup = '';
  if (slide.kind === 'cover') {
    centerMarkup = `
      <div class="cover-spacer"></div>
      <div class="cover-card" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        <span class="badge">${escapeHtml(slide.eyebrow)}</span>
        <h1 class="cover-title">${escapeHtml(slide.heading)}</h1>
        <p class="lead-copy">${escapeHtml(slide.summary)}</p>
        <div class="meta-line">${escapeHtml(story.authorName)} · ${escapeHtml(story.publishedLabel)}</div>
      </div>`;
  } else if (slide.kind === 'matrix' && slide.items?.length) {
    centerMarkup = `
      <div class="panel-header" animate-in="fade-in" animate-in-duration="0.35s">
        <span class="badge">${escapeHtml(slide.eyebrow)}</span>
        <h2>${escapeHtml(slide.heading)}</h2>
      </div>
      <div class="matrix-stack" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        ${slide.items
          .map(
            item => `
          <div class="matrix-card">
            <div class="matrix-top">
              <strong>${escapeHtml(item.name)}</strong>
              <span class="metric-pill">${escapeHtml(item.primaryMetric)}</span>
            </div>
            ${item.highlight ? `<p>${escapeHtml(item.highlight)}</p>` : ''}
          </div>`
          )
          .join('')}
      </div>`;
  } else {
    centerMarkup = `
      <div class="insight-card" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        <span class="badge">${escapeHtml(slide.eyebrow)}</span>
        <h2>${escapeHtml(slide.heading)}</h2>
        <p class="insight-copy">${escapeHtml(slide.summary)}</p>
        ${bulletsMarkup}
      </div>`;
  }

  const outlinkMarkup = isLast
    ? `
      <amp-story-page-outlink layout="nodisplay">
        <a href="${escapeHtml(story.articleUrl)}">Read Full Benchmark Guide</a>
      </amp-story-page-outlink>`
    : '';

  return `
    <amp-story-page id="${escapeHtml(slide.id)}">
      <amp-story-grid-layer template="fill">
        <amp-img src="${escapeHtml(slide.imageUrl)}" width="720" height="1280" layout="responsive" alt="${escapeHtml(slide.imageAlt)}"></amp-img>
      </amp-story-grid-layer>
      <amp-story-grid-layer template="vertical" class="scrim-layer">
        <div class="scrim-box"></div>
      </amp-story-grid-layer>
      <amp-story-grid-layer template="vertical" class="story-layer">
        <div class="brand-header">
          <span class="brand-chip">ToolValueLab</span>
        </div>
        ${centerMarkup}
      </amp-story-grid-layer>${outlinkMarkup}
    </amp-story-page>`;
}

export function renderAmpStoryHtml(story: WebStoryData, options: { noindex?: boolean } = {}): string {
  const robots = options.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        mainEntityOfPage: story.storyUrl,
        headline: story.title,
        description: story.description,
        isBasedOn: story.articleUrl,
        image: [story.posterPortraitUrl, story.posterSquareUrl, story.posterLandscapeUrl],
        datePublished: story.datePublishedIso,
        dateModified: story.dateModifiedIso,
        author: {
          '@type': 'Organization',
          name: story.authorName,
          url: `${SITE_URL}/about-toolvaluelab/`,
        },
        publisher: {
          '@type': 'Organization',
          name: SITE_NAME,
          url: SITE_URL,
          logo: {
            '@type': 'ImageObject',
            url: story.publisherLogoUrl,
            width: 192,
            height: 192,
          },
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Web Stories', item: `${SITE_URL}/stories/` },
          { '@type': 'ListItem', position: 3, name: story.title, item: story.storyUrl },
        ],
      },
    ],
  };

  const jsonLdString = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
  const pagesMarkup = story.slides
    .map((slide, idx) => renderSlideBody(slide, story, idx === story.slides.length - 1))
    .join('\n');

  return `<!doctype html>
<html amp lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1" />
  <script async src="https://cdn.ampproject.org/v0.js"></script>
  <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
  <title>${escapeHtml(story.title)} — Web Story | ${escapeHtml(SITE_NAME)}</title>
  <meta name="description" content="${escapeHtml(story.description)}" />
  <meta name="robots" content="${robots}" />
  <link rel="canonical" href="${escapeHtml(story.storyUrl)}" />
  <link rel="icon" href="${SITE_URL}/brand/story-logo.png" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />
  <meta property="og:title" content="${escapeHtml(story.title)}" />
  <meta property="og:description" content="${escapeHtml(story.description)}" />
  <meta property="og:url" content="${escapeHtml(story.storyUrl)}" />
  <meta property="og:image" content="${escapeHtml(story.posterPortraitUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(story.title)}" />
  <meta name="twitter:description" content="${escapeHtml(story.description)}" />
  <meta name="twitter:image" content="${escapeHtml(story.posterPortraitUrl)}" />
  <style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>
  <style amp-custom>
    amp-story {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #f8fafc;
    }
    .scrim-layer {
      padding: 0;
    }
    .scrim-box {
      width: 100%;
      height: 100%;
      background: linear-gradient(180deg, rgba(6, 10, 22, 0.35) 0%, rgba(6, 10, 22, 0.58) 45%, rgba(6, 10, 22, 0.92) 100%);
    }
    .story-layer {
      padding: 64px 24px 88px;
      align-content: space-between;
      color: #f8fafc;
    }
    .brand-header {
      display: flex;
      justify-content: flex-start;
    }
    .brand-chip {
      display: inline-block;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(15, 23, 42, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.22);
      color: #e2e8f0;
    }
    .cover-spacer {
      min-height: 80px;
    }
    .badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      padding: 5px 11px;
      border-radius: 999px;
      margin-bottom: 12px;
      background: rgba(56, 189, 248, 0.18);
      border: 1px solid rgba(56, 189, 248, 0.52);
      color: #7dd3fc;
    }
    .theme-software-reviews .badge {
      background: rgba(255, 69, 104, 0.2);
      border-color: rgba(255, 69, 104, 0.58);
      color: #fda4af;
    }
    .theme-business-software .badge {
      background: rgba(52, 211, 153, 0.18);
      border-color: rgba(52, 211, 153, 0.52);
      color: #6ee7b7;
    }
    .theme-cloud-hosting .badge {
      background: rgba(96, 165, 250, 0.2);
      border-color: rgba(96, 165, 250, 0.55);
      color: #93c5fd;
    }
    .cover-card, .insight-card {
      background: rgba(11, 17, 32, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 20px;
      padding: 22px 20px;
    }
    .cover-title {
      font-size: 25px;
      line-height: 1.22;
      font-weight: 800;
      margin: 0 0 12px;
      color: #ffffff;
    }
    h2 {
      font-size: 22px;
      line-height: 1.25;
      font-weight: 800;
      margin: 0 0 10px;
      color: #ffffff;
    }
    .lead-copy, .insight-copy {
      font-size: 15px;
      line-height: 1.5;
      color: #cbd5e1;
      margin: 0;
    }
    .meta-line {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid rgba(255, 255, 255, 0.14);
      font-size: 12px;
      font-weight: 600;
      color: #94a3b8;
    }
    .panel-header {
      margin-bottom: 10px;
    }
    .matrix-stack {
      display: grid;
      gap: 10px;
    }
    .matrix-card {
      background: rgba(11, 17, 32, 0.86);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 14px;
      padding: 12px 14px;
    }
    .matrix-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      margin-bottom: 5px;
    }
    .matrix-top strong {
      font-size: 15px;
      color: #ffffff;
    }
    .metric-pill {
      font-size: 12px;
      font-weight: 700;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.12);
      color: #f8fafc;
      text-align: right;
    }
    .matrix-card p {
      font-size: 13px;
      line-height: 1.4;
      color: #cbd5e1;
      margin: 0;
    }
    .bullet-list {
      margin: 12px 0 0;
      padding-left: 18px;
      color: #e2e8f0;
      font-size: 14px;
      line-height: 1.45;
    }
    .bullet-list li {
      margin-bottom: 6px;
    }
  </style>
  <script type="application/ld+json">${jsonLdString}</script>
</head>
<body>
  <amp-story class="theme-${escapeHtml(story.themeId)}" standalone title="${escapeHtml(story.title)}" publisher="${escapeHtml(SITE_NAME)}" publisher-logo-src="${escapeHtml(story.publisherLogoUrl)}" poster-portrait-src="${escapeHtml(story.posterPortraitUrl)}" poster-square-src="${escapeHtml(story.posterSquareUrl)}" poster-landscape-src="${escapeHtml(story.posterLandscapeUrl)}">
${pagesMarkup}
  </amp-story>
</body>
</html>`;
}
