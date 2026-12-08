import { getAllPosts } from '@/lib/content';
import { shouldBlockIndexing } from '@/lib/indexing';
import { isIndexable } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

export const revalidate = 300;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  if (shouldBlockIndexing()) {
    return new Response(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
      {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      }
    );
  }

  const posts = (await getAllPosts()).filter(post =>
    isIndexable(post, `${SITE_URL}${new URL(post.link).pathname}`)
  );

  const items = posts
    .map(post => {
      const storyUrl = `${SITE_URL}/stories/${encodeURIComponent(post.slug)}/`;
      const lastMod = new Date(
        post.modified_gmt ? `${post.modified_gmt}Z` : `${post.modified}+05:30`
      ).toISOString();
      return `<url><loc>${escapeXml(storyUrl)}</loc><lastmod>${escapeXml(lastMod)}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeXml(`${SITE_URL}/stories/`)}</loc><changefreq>daily</changefreq><priority>0.7</priority></url>${items}</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600',
    },
  });
}
