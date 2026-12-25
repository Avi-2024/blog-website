import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import type { WPPost } from '../src/lib/content';
import { buildWebStory, clampStoryText, fitCompleteCopy, renderAmpStoryHtml } from '../src/lib/web-story';
import { isStoryMediaVariant, renderStoryPlateJpeg } from '../src/lib/story-media';
import { SITE_URL } from '../src/lib/site';

function makePost(overrides: Partial<WPPost> = {}): WPPost {
  return {
    id: 101,
    status: 'publish',
    slug: 'posthog-vs-plausible-vs-umami-privacy-analytics-2026',
    link: `${SITE_URL}/posthog-vs-plausible-vs-umami-privacy-analytics-2026/`,
    date: '2026-12-08T09:00:00',
    date_gmt: '2026-12-08T03:30:00',
    modified: '2026-12-08T09:00:00',
    modified_gmt: '2026-12-08T03:30:00',
    title: { rendered: 'PostHog vs Plausible &amp; Umami: GDPR Analytics Pricing (2026)' },
    excerpt: { rendered: '<p>Cookie-free analytics bundle weights &amp; 500k event costs compared.</p>' },
    content: {
      rendered: `
        <p>Choosing between <strong>Plausible</strong>, <strong>Umami</strong>, and <strong>PostHog</strong> changes both bundle size and GDPR banners.</p>
        <h2>Pricing &amp; Core Trade-Offs</h2>
        <table>
          <thead><tr><th>Tool</th><th>Weight</th><th>Monthly Cost</th><th>Best For</th></tr></thead>
          <tbody>
            <tr><td>Plausible</td><td>1 KB</td><td>$29–$39/mo</td><td>Content blogs &amp; executive metrics</td></tr>
            <tr><td>Umami</td><td>2 KB</td><td>$0 self-host</td><td>Multi-site Postgres teams</td></tr>
            <tr><td>PostHog</td><td>Full SDK</td><td>1M events free</td><td>SaaS funnels &amp; flags</td></tr>
          </tbody>
        </table>
        <h2>Keep Scripts Asynchronous</h2>
        <p>Load telemetry after hydration so LCP stays fast on mobile devices.</p>
        <ul><li>Use first-party proxy rewrites.</li><li>Strip PII before sending events.</li></ul>
        <h2>Frequently Asked Questions</h2>
        <h3>Do Plausible or Umami require cookie banners?</h3>
        <p>Default cookieless modes use rotating daily hashes and avoid invasive cookie popups.</p>
      `,
    },
    author: 1,
    featured_media: 0,
    categories: [2],
    tags: [],
    _embedded: {
      author: [{ id: 1, name: 'ToolValueLab', slug: 'toolvaluelab', link: '/author/toolvaluelab/' }],
      media: [{ source_url: '/featured/sample.svg', alt_text: 'Sample analytics cover' }],
      terms: [[{ id: 2, name: 'Software Reviews', slug: 'software-reviews', link: `${SITE_URL}/category/software-reviews/` }], []],
    },
    ...overrides,
  };
}

test('story media plates generate valid 3:4 poster and 9:16 slide JPEGs without text bloat', async () => {
  assert.equal(isStoryMediaVariant('poster'), true);
  assert.equal(isStoryMediaVariant('slide-6'), true);
  assert.equal(isStoryMediaVariant('invalid-variant'), false);

  const poster = await renderStoryPlateJpeg('test-slug', 'cloud-hosting', 'poster');
  const posterMeta = await sharp(poster).metadata();
  assert.equal(posterMeta.format, 'jpeg');
  assert.equal(posterMeta.width, 720);
  assert.equal(posterMeta.height, 960);

  const slide = await renderStoryPlateJpeg('test-slug', 'ai-tools', 'slide-2');
  const slideMeta = await sharp(slide).metadata();
  assert.equal(slideMeta.width, 720);
  assert.equal(slideMeta.height, 1280);

  const logoMeta = await sharp(path.join(process.cwd(), 'public/brand/story-logo.png')).metadata();
  assert.equal(logoMeta.format, 'png');
  assert.equal(logoMeta.width, 192);
  assert.equal(logoMeta.height, 192);
  assert.equal(logoMeta.hasAlpha, false);
});

test('clampStoryText and fitCompleteCopy avoid awkward mid-sentence cutoffs and escape HTML safely', () => {
  assert.equal(clampStoryText('One   two   three   four', 14), 'One two three…');
  assert.equal(clampStoryText('One two superlongword', 14), 'One two…');
  assert.equal(
    fitCompleteCopy('First full sentence here. Second longer sentence that would exceed the cap easily.', 32),
    'First full sentence here.'
  );
  assert.equal(
    fitCompleteCopy(
      'In their default cookieless modes using daily-rotating hashes without cross-site identifiers, neither stores cookies on visitor browsers—meaning most publishers avoid popups.',
      160
    ),
    'In their default cookieless modes using daily-rotating hashes without cross-site identifiers, neither stores cookies on visitor browsers.'
  );
  const post = makePost({
    title: { rendered: 'A <script> & "Quote" Test < 10ms' },
  });
  const story = buildWebStory(post);
  assert.equal(story.slides.length, 6);
  const html = renderAmpStoryHtml(story, { noindex: true });
  assert.match(html, /<meta name="robots" content="noindex, nofollow" \/>/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE_URL}/stories/${post.slug}/"`));
  assert.equal(html.includes('<script>'), false);
  assert.match(html, /<amp-story-page-outlink layout="nodisplay">/);
});

test('every live editorial post produces compliant AMP Web Story structure and JSON-LD', () => {
  const editorialDir = path.join(process.cwd(), 'editorial');
  const articleFiles = readdirSync(editorialDir).filter(
    f => f.endsWith('.json') && !f.includes('schedule') && !f.includes('syndication') && !f.includes('history')
  );
  assert.ok(articleFiles.length >= 20);

  for (let idx = 0; idx < articleFiles.length; idx += 1) {
    const raw = JSON.parse(readFileSync(path.join(editorialDir, articleFiles[idx]), 'utf8'));
    const candidate = makePost({
      id: 200 + idx,
      slug: raw.slug,
      link: `${SITE_URL}/${raw.slug}/`,
      title: { rendered: raw.title },
      excerpt: { rendered: raw.excerpt },
      content: { rendered: raw.html },
      nexilo_seo: raw.seo,
    });

    const story = buildWebStory(candidate);
    assert.ok(story.slides.length >= 5 && story.slides.length <= 8, `Unexpected slide count for ${raw.slug}`);
    const html = renderAmpStoryHtml(story);

    assert.match(html, /^<!doctype html>\s*<html amp lang="en">/);
    assert.match(html, /<style amp-boilerplate>/);
    assert.match(html, /<style amp-custom>/);
    assert.match(html, /<script async src="https:\/\/cdn\.ampproject\.org\/v0\.js"><\/script>/);
    assert.match(html, /<script async custom-element="amp-story" src="https:\/\/cdn\.ampproject\.org\/v0\/amp-story-1\.0\.js"><\/script>/);
    assert.match(html, /<meta name="robots" content="index, follow, max-image-preview:large" \/>/);
    assert.equal((html.match(/<amp-story-page(?:\s|>)/g) || []).length, story.slides.length);
    assert.equal((html.match(/<amp-story-page-outlink\b/g) || []).length, 1);

    const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    assert.ok(ldMatch, `Missing JSON-LD for ${raw.slug}`);
    const ld = JSON.parse(ldMatch[1]);
    assert.equal(ld['@graph'][0]['@type'], 'Article');
    assert.equal(ld['@graph'][0].mainEntityOfPage, `${SITE_URL}/stories/${raw.slug}/`);
  }
});
