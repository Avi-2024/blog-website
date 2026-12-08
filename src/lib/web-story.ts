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
  kind: 'cover' | 'matrix' | 'spotlight' | 'light-checklist' | 'faq' | 'finale';
  stepNumber: string;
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

/**
 * Picks complete sentences up to maxLen to prevent awkward mid-sentence ellipsis cutoffs.
 * Falls back cleanly to clause boundaries (em-dash / semicolon / comma) if sentence 1 alone is longer.
 */
export function fitCompleteCopy(text: string, maxLen: number): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;

  const sentences = clean.match(/[^.!?]+(?:[.!?]+|$)/g)?.map(s => s.trim()).filter(Boolean) ?? [];
  if (sentences.length > 0 && sentences[0].length <= maxLen) {
    let out = sentences[0];
    for (let i = 1; i < sentences.length; i += 1) {
      if (out.length + 1 + sentences[i].length <= maxLen) {
        out = `${out} ${sentences[i]}`;
      } else {
        break;
      }
    }
    return out;
  }

  // Single long sentence: split on clean em-dash/parenthetical/semicolon clause if possible
  const firstClause = clean.split(/\s*[—;:(]\s*/)[0]?.trim();
  if (firstClause && firstClause.length >= 36 && firstClause.length <= maxLen) {
    return /[.!?]$/.test(firstClause) ? firstClause : `${firstClause.replace(/[,]+$/, '')}.`;
  }

  return clampStoryText(clean, maxLen);
}

function formatCompactMetric(raw: string, maxLen = 42): string {
  const clean = raw.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const firstClause = clean.split(/\s*[,—;]\s*/)[0]?.trim();
  if (firstClause && firstClause.length >= 8 && firstClause.length <= maxLen) return firstClause;
  return clampStoryText(clean, maxLen);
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
    if (row[1].includes('<th') && items.length === 0 && !row[1].includes('<td')) continue;

    const name = clampStoryText(cells[0], 30);
    const second = formatCompactMetric(cells[1]);
    const third = cells[2] ? formatCompactMetric(cells[2]) : '';
    const fourth = cells[3] ? fitCompleteCopy(cells[3], 92) : '';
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

    const allBullets = [...chunk.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
      .map(m => fitCompleteCopy(stripHtml(m[1]), 110))
      .filter(Boolean);

    const hasParagraph = paragraphs.length > 0;
    const leadSummary = hasParagraph ? fitCompleteCopy(paragraphs[0], 170) : '';
    const bullets = allBullets.slice(0, 3);

    if (hasParagraph || bullets.length > 0) {
      sections.push({
        heading: clampStoryText(heading.replace(/^\d+\.\s*/, ''), 86),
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
  const categoryLabel = clampStoryText(stripHtml(primaryCategory?.name || 'Software Benchmarks'), 26);
  const fullTitle = stripHtml(post.title.rendered);
  const storyTitle = clampStoryText(fullTitle, 88);
  const description = fitCompleteCopy(stripHtml(post.nexilo_seo?.description || post.excerpt.rendered || fullTitle), 170);
  const author = authorOf(post);
  const { html, faqs } = prepareArticleHtml(post.content.rendered);

  const mediaBase = `${SITE_URL}/story-media/${encodeURIComponent(post.slug)}`;
  const storyUrl = `${SITE_URL}/stories/${encodeURIComponent(post.slug)}/`;
  const articleUrl = `${SITE_URL}/${encodeURIComponent(post.slug)}/`;

  const comparisonItems = extractTableComparison(html);
  const sections = extractSectionInsights(html).filter(
    s => !/frequently asked questions|\bfaq\b/i.test(s.heading)
  );
  const rawParagraphs = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map(m => stripHtml(m[1]))
    .filter(p => p.length > 40);

  const slides: StorySlide[] = [];

  // Slide 1: Editorial Hero Cover (no outlink per AMP rule)
  slides.push({
    id: 'cover',
    kind: 'cover',
    stepNumber: '00',
    eyebrow: categoryLabel,
    heading: storyTitle,
    summary: fitCompleteCopy(rawParagraphs[0] || description, 175),
    imageUrl: `${mediaBase}/slide-1/`,
    imageAlt: `${storyTitle} visual summary cover`,
  });

  // Slide 2: Side-by-side Scoreboard OR Section #1
  if (comparisonItems.length >= 2) {
    slides.push({
      id: 'comparison-snapshot',
      kind: 'matrix',
      stepNumber: '01',
      eyebrow: 'BENCHMARK MATRIX',
      heading: 'At-a-Glance Comparison',
      summary: 'Verified metrics and tier positioning for 2026.',
      items: comparisonItems,
      imageUrl: `${mediaBase}/slide-2/`,
      imageAlt: `${storyTitle} comparison scoreboard`,
    });
  } else if (sections[0]) {
    slides.push({
      id: 'insight-primary',
      kind: 'spotlight',
      stepNumber: '01',
      eyebrow: 'KEY FINDING',
      heading: sections[0].heading,
      summary: sections[0].summary,
      bullets: sections[0].bullets.slice(0, 2),
      imageUrl: `${mediaBase}/slide-2/`,
      imageAlt: `${sections[0].heading} breakdown`,
    });
  }

  // Slide 3: Spotlight Key Finding
  const spotlightSection = comparisonItems.length >= 2 ? sections[0] : sections[1];
  slides.push({
    id: 'key-finding',
    kind: 'spotlight',
    stepNumber: '02',
    eyebrow: 'STACK DECISION',
    heading: spotlightSection?.heading || 'Where Each Option Fits Best',
    summary: spotlightSection
      ? spotlightSection.summary
      : fitCompleteCopy(rawParagraphs[1] || description, 165),
    bullets: spotlightSection?.bullets?.slice(0, 2) || [],
    imageUrl: `${mediaBase}/slide-3/`,
    imageAlt: `${spotlightSection?.heading || storyTitle} key finding`,
  });

  // Slide 4: Clean Light Paper Editorial Checklist
  const checklistSection = sections.find(s => s.bullets.length >= 2 && s !== spotlightSection)
    || sections[comparisonItems.length >= 2 ? 1 : 2]
    || sections[0];
  slides.push({
    id: 'implementation-checklist',
    kind: 'light-checklist',
    stepNumber: '03',
    eyebrow: 'PRACTICAL CHECKLIST',
    heading: checklistSection?.heading || 'Rollout Best Practices',
    summary: checklistSection?.summary || fitCompleteCopy(rawParagraphs[2] || description, 150),
    bullets: checklistSection?.bullets?.length
      ? checklistSection.bullets.slice(0, 3)
      : [
          'Verify tier limits and recurring add-on pricing early.',
          'Benchmark real workflow overhead before annual lock-in.',
        ],
    imageUrl: `${mediaBase}/slide-4/`,
    imageAlt: `${checklistSection?.heading || storyTitle} checklist`,
  });

  // Slide 5: Buyer FAQ Spotlight
  const topFaq = faqs[0];
  slides.push({
    id: 'buyer-faq',
    kind: 'faq',
    stepNumber: '04',
    eyebrow: 'BUYER FAQ',
    heading: topFaq
      ? clampStoryText(topFaq.question, 74)
      : sections[2]?.heading || 'Key Trade-Off to Verify',
    summary: topFaq
      ? fitCompleteCopy(topFaq.answer, 178)
      : sections[2]?.summary || fitCompleteCopy(description, 178),
    imageUrl: `${mediaBase}/slide-5/`,
    imageAlt: `${topFaq?.question || storyTitle} buyer FAQ`,
  });

  // Slide 6: Verdict & Outlink
  slides.push({
    id: 'full-guide-verdict',
    kind: 'finale',
    stepNumber: '05',
    eyebrow: 'BOTTOM LINE',
    heading: 'Explore the Full Benchmark',
    summary: fitCompleteCopy(
      faqs[1]?.answer || sections[sections.length - 1]?.summary || description,
      165
    ),
    bullets: [
      'Side-by-side tier pricing & unit economics',
      'Architecture checklists, edge cases & FAQs',
    ],
    imageUrl: `${mediaBase}/slide-6/`,
    imageAlt: `${storyTitle} full guide CTA`,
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
  const isLight = slide.kind === 'light-checklist';
  const scrimClass = isLight
    ? 'scrim-box scrim-light-base'
    : slide.kind === 'cover'
      ? 'scrim-box scrim-cover'
      : 'scrim-box scrim-dark';
  const layerClass = isLight ? 'story-layer story-layer-light' : 'story-layer';

  let contentMarkup = '';
  if (slide.kind === 'cover') {
    contentMarkup = `
      <div class="cover-wrap" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        <span class="badge">${escapeHtml(slide.eyebrow)}</span>
        <h1 class="cover-title">${escapeHtml(slide.heading)}</h1>
        <div class="accent-bar"></div>
        <p class="lead-copy">${escapeHtml(slide.summary)}</p>
        <div class="meta-line">By ${escapeHtml(story.authorName)} · ${escapeHtml(story.publishedLabel)}</div>
      </div>`;
  } else if (slide.kind === 'matrix' && slide.items?.length) {
    contentMarkup = `
      <div class="matrix-layout">
        <div class="section-head" animate-in="fade-in" animate-in-duration="0.35s">
          <span class="step-label">${escapeHtml(slide.stepNumber)} · ${escapeHtml(slide.eyebrow)}</span>
          <h2>${escapeHtml(slide.heading)}</h2>
        </div>
        <div class="matrix-stack" animate-in="fly-in-bottom" animate-in-duration="0.45s">
          ${slide.items
            .map(
              item => `
            <div class="matrix-row">
              <div class="matrix-row-head">
                <strong>${escapeHtml(item.name)}</strong>
                <span class="metric-pill">${escapeHtml(item.primaryMetric)}</span>
              </div>
              ${item.highlight ? `<p>${escapeHtml(item.highlight)}</p>` : ''}
            </div>`
            )
            .join('')}
        </div>
      </div>`;
  } else if (slide.kind === 'spotlight') {
    const bulletItems = slide.bullets?.length
      ? `<div class="takeaway-stack">
          ${slide.bullets
            .map(
              (b, idx) =>
                `<div class="takeaway-row"><span class="takeaway-num">0${idx + 1}</span><span>${escapeHtml(b)}</span></div>`
            )
            .join('')}
        </div>`
      : '';
    contentMarkup = `
      <div class="spotlight-layout" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        <div class="giant-num">${escapeHtml(slide.stepNumber)}</div>
        <span class="badge">${escapeHtml(slide.eyebrow)}</span>
        <h2 class="spotlight-title">${escapeHtml(slide.heading)}</h2>
        <div class="accent-bar"></div>
        ${slide.summary ? `<p class="spotlight-copy">${escapeHtml(slide.summary)}</p>` : ''}
        ${bulletItems}
      </div>`;
  } else if (slide.kind === 'light-checklist') {
    const checkItems = (slide.bullets || [])
      .map(
        b =>
          `<div class="check-row"><span class="check-mark">&#10003;</span><span>${escapeHtml(b)}</span></div>`
      )
      .join('');
    contentMarkup = `
      <div class="light-layout" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        <div class="section-head-light">
          <span class="step-label-light">${escapeHtml(slide.stepNumber)} · ${escapeHtml(slide.eyebrow)}</span>
          <h2>${escapeHtml(slide.heading)}</h2>
          <p>${escapeHtml(slide.summary)}</p>
        </div>
        <div class="check-stack">
          ${checkItems}
        </div>
      </div>`;
  } else if (slide.kind === 'faq') {
    contentMarkup = `
      <div class="faq-layout" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        <div class="faq-tag">
          <span class="q-badge">Q</span>
          <span class="faq-eyebrow">${escapeHtml(slide.eyebrow)}</span>
        </div>
        <h2 class="faq-question">${escapeHtml(slide.heading)}</h2>
        <div class="accent-bar"></div>
        <p class="faq-answer">${escapeHtml(slide.summary)}</p>
      </div>`;
  } else {
    const bulletsMarkup = slide.bullets?.length
      ? `<div class="finale-points">${slide.bullets
          .map(b => `<div class="finale-point"><span class="dot"></span><span>${escapeHtml(b)}</span></div>`)
          .join('')}</div>`
      : '';
    contentMarkup = `
      <div class="finale-layout" animate-in="fly-in-bottom" animate-in-duration="0.45s">
        <span class="badge">${escapeHtml(slide.stepNumber)} · ${escapeHtml(slide.eyebrow)}</span>
        <h2 class="finale-title">${escapeHtml(slide.heading)}</h2>
        <p class="finale-copy">${escapeHtml(slide.summary)}</p>
        ${bulletsMarkup}
      </div>`;
  }

  const outlinkMarkup = isLast
    ? `
      <amp-story-page-outlink layout="nodisplay">
        <a href="${escapeHtml(story.articleUrl)}">Read Full Guide</a>
      </amp-story-page-outlink>`
    : '';

  return `
    <amp-story-page id="${escapeHtml(slide.id)}">
      <amp-story-grid-layer template="fill">
        <amp-img src="${escapeHtml(slide.imageUrl)}" width="720" height="1280" layout="responsive" alt="${escapeHtml(slide.imageAlt)}"></amp-img>
      </amp-story-grid-layer>
      <amp-story-grid-layer template="vertical" class="scrim-layer">
        <div class="${scrimClass}"></div>
      </amp-story-grid-layer>
      <amp-story-grid-layer template="vertical" class="${layerClass}">
        <div class="brand-header">
          <span class="brand-name ${isLight ? 'brand-dark' : ''}"><span class="brand-dot"></span>ToolValueLab</span>
        </div>
        ${contentMarkup}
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
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" />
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
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #f8fafc;
      letter-spacing: -0.01em;
    }
    .scrim-layer {
      padding: 0;
    }
    .scrim-box {
      width: 100%;
      height: 100%;
    }
    .scrim-dark {
      background: linear-gradient(
        180deg,
        rgba(8, 12, 24, 0.42) 0%,
        rgba(8, 12, 24, 0.28) 28%,
        rgba(8, 12, 24, 0.72) 58%,
        rgba(6, 9, 19, 0.94) 100%
      );
    }
    .scrim-cover {
      background: linear-gradient(
        180deg,
        rgba(8, 12, 24, 0.35) 0%,
        rgba(8, 12, 24, 0.08) 38%,
        rgba(8, 12, 24, 0.85) 68%,
        rgba(6, 9, 19, 0.97) 100%
      );
    }
    .scrim-light-base {
      background: linear-gradient(
        180deg,
        rgba(248, 250, 252, 0.28) 0%,
        rgba(248, 250, 252, 0.35) 100%
      );
    }
    .story-layer {
      padding: 58px 24px 108px;
      grid-template-rows: auto 1fr;
      align-content: stretch;
      color: #f8fafc;
    }
    .story-layer-light {
      color: #0f172a;
    }
    .cover-wrap {
      align-self: end;
      background: rgba(7, 10, 20, 0.88);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 18px;
      padding: 20px 18px;
    }
    .brand-header {
      display: flex;
      align-items: center;
    }
    .brand-name {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: rgba(248, 250, 252, 0.94);
      background: rgba(8, 12, 24, 0.62);
      border: 1px solid rgba(255, 255, 255, 0.14);
      padding: 5px 11px;
      border-radius: 999px;
    }
    .brand-name.brand-dark {
      color: #0f172a;
      background: rgba(255, 255, 255, 0.88);
      border-color: rgba(15, 23, 42, 0.12);
    }
    .brand-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #38bdf8;
    }
    .theme-software-reviews .brand-dot,
    .theme-software-reviews .accent-bar,
    .theme-software-reviews .q-badge,
    .theme-software-reviews .dot {
      background: #ff3b6b;
    }
    .theme-business-software .brand-dot,
    .theme-business-software .accent-bar,
    .theme-business-software .q-badge,
    .theme-business-software .dot {
      background: #10b981;
    }
    .theme-cloud-hosting .brand-dot,
    .theme-cloud-hosting .accent-bar,
    .theme-cloud-hosting .q-badge,
    .theme-cloud-hosting .dot {
      background: #60a5fa;
    }
    .accent-bar {
      width: 44px;
      height: 4px;
      border-radius: 999px;
      background: #38bdf8;
      margin: 14px 0;
    }
    .badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 6px;
      margin-bottom: 12px;
      background: rgba(56, 189, 248, 0.16);
      color: #7dd3fc;
    }
    .theme-software-reviews .badge,
    .theme-software-reviews .step-label {
      color: #ff809f;
      background: rgba(255, 59, 107, 0.16);
    }
    .theme-business-software .badge,
    .theme-business-software .step-label {
      color: #6ee7b7;
      background: rgba(16, 185, 129, 0.16);
    }
    .theme-cloud-hosting .badge,
    .theme-cloud-hosting .step-label {
      color: #93c5fd;
      background: rgba(96, 165, 250, 0.16);
    }

    /* Slide 1 Cover */
    .cover-title {
      font-size: 25px;
      line-height: 1.24;
      font-weight: 700;
      margin: 0;
      color: #ffffff;
      letter-spacing: -0.025em;
    }
    .lead-copy {
      font-size: 15px;
      line-height: 1.55;
      color: #e2e8f0;
      margin: 0 0 16px;
    }
    .meta-line {
      font-size: 12px;
      font-weight: 600;
      color: #94a3b8;
    }

    /* Slide 2 Scoreboard Matrix */
    .matrix-layout {
      display: grid;
      gap: 12px;
      align-self: center;
    }
    .section-head {
      background: rgba(7, 10, 20, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 14px;
      padding: 12px 14px;
    }
    .section-head .step-label {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      padding: 4px 9px;
      border-radius: 6px;
      margin-bottom: 6px;
      background: rgba(56, 189, 248, 0.2);
      color: #7dd3fc;
    }
    .section-head h2 {
      font-size: 21px;
      line-height: 1.25;
      font-weight: 700;
      margin: 0;
      color: #ffffff;
    }
    .matrix-stack {
      display: grid;
      gap: 10px;
    }
    .matrix-row {
      background: rgba(8, 12, 24, 0.88);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-left: 3px solid #38bdf8;
      border-radius: 12px;
      padding: 12px 14px;
    }
    .theme-software-reviews .matrix-row { border-left-color: #ff3b6b; }
    .theme-business-software .matrix-row { border-left-color: #10b981; }
    .theme-cloud-hosting .matrix-row { border-left-color: #60a5fa; }
    .matrix-row-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px 10px;
      margin-bottom: 6px;
    }
    .matrix-row-head strong {
      font-size: 15px;
      font-weight: 700;
      color: #ffffff;
    }
    .metric-pill {
      font-size: 12px;
      font-weight: 600;
      color: #f8fafc;
      background: rgba(255, 255, 255, 0.12);
      padding: 3px 9px;
      border-radius: 6px;
    }
    .matrix-row p {
      font-size: 13px;
      line-height: 1.45;
      color: #cbd5e1;
      margin: 0;
    }

    /* Slide 3 Spotlight */
    .spotlight-layout {
      align-self: center;
      background: rgba(9, 13, 25, 0.78);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 18px;
      padding: 20px 18px;
    }
    .giant-num {
      font-size: 46px;
      line-height: 1;
      font-weight: 800;
      color: rgba(255, 255, 255, 0.12);
      margin-bottom: 4px;
      letter-spacing: -0.04em;
    }
    .spotlight-title {
      font-size: 23px;
      line-height: 1.24;
      font-weight: 700;
      color: #ffffff;
      margin: 0;
    }
    .spotlight-copy {
      font-size: 15px;
      line-height: 1.55;
      color: #e2e8f0;
      margin: 0 0 18px;
    }
    .takeaway-stack {
      display: grid;
      gap: 10px;
    }
    .takeaway-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      font-size: 13.5px;
      line-height: 1.45;
      color: #f1f5f9;
      background: rgba(255, 255, 255, 0.06);
      padding: 10px 12px;
      border-radius: 10px;
    }
    .takeaway-num {
      font-size: 11px;
      font-weight: 700;
      color: #94a3b8;
      margin-top: 2px;
    }

    /* Slide 4 Light Editorial Contrast */
    .light-layout {
      align-self: center;
      display: grid;
      gap: 14px;
      background: rgba(255, 255, 255, 0.92);
      border: 1px solid rgba(15, 23, 42, 0.1);
      border-radius: 18px;
      padding: 18px 16px;
    }
    .step-label-light {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.09em;
      text-transform: uppercase;
      color: #ef2458;
      margin-bottom: 6px;
    }
    .theme-business-software .step-label-light { color: #059669; }
    .theme-ai-tools .step-label-light { color: #0284c7; }
    .theme-cloud-hosting .step-label-light { color: #2563eb; }
    .section-head-light h2 {
      font-size: 21px;
      line-height: 1.24;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 8px;
    }
    .section-head-light p {
      font-size: 14.5px;
      line-height: 1.5;
      color: #334155;
      margin: 0;
    }
    .check-stack {
      display: grid;
      gap: 10px;
    }
    .check-row {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(15, 23, 42, 0.08);
      border-radius: 10px;
      padding: 12px 13px;
      font-size: 13.5px;
      line-height: 1.42;
      color: #1e293b;
      font-weight: 500;
    }
    .check-mark {
      font-weight: 800;
      color: #10b981;
      font-size: 15px;
      line-height: 1.2;
    }

    /* Slide 5 Centered Q&A Spotlight */
    .faq-layout {
      align-self: center;
      background: rgba(9, 13, 25, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 18px;
      padding: 22px 18px;
    }
    .faq-tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
    }
    .q-badge {
      display: inline-grid;
      place-items: center;
      width: 24px;
      height: 24px;
      border-radius: 6px;
      background: #38bdf8;
      color: #0f172a;
      font-size: 13px;
      font-weight: 800;
    }
    .faq-eyebrow {
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #cbd5e1;
    }
    .faq-question {
      font-size: 24px;
      line-height: 1.28;
      font-weight: 700;
      color: #ffffff;
      margin: 0;
      letter-spacing: -0.02em;
    }
    .faq-answer {
      font-size: 15.5px;
      line-height: 1.6;
      color: #e2e8f0;
      margin: 0;
    }

    /* Slide 6 Finale */
    .finale-layout {
      align-self: center;
      background: rgba(9, 13, 25, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 18px;
      padding: 22px 18px;
    }
    .finale-title {
      font-size: 25px;
      line-height: 1.22;
      font-weight: 700;
      color: #ffffff;
      margin: 0 0 12px;
    }
    .finale-copy {
      font-size: 15px;
      line-height: 1.55;
      color: #cbd5e1;
      margin: 0 0 20px;
    }
    .finale-points {
      display: grid;
      gap: 10px;
    }
    .finale-point {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      color: #f8fafc;
      font-weight: 500;
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: #38bdf8;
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
