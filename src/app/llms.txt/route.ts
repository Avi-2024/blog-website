import { getAllPosts, postPath } from '@/lib/content';
import { SITE_NAME, SITE_DESCRIPTION, SITE_URL } from '@/lib/site';
import { stripHtml } from '@/lib/editorial';

export const revalidate = 3600;

export async function GET() {
  const posts = await getAllPosts();
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    '## Key Hubs',
    `- [Home](${SITE_URL}/): Independent SaaS pricing benchmarks, AI developer tool comparisons, and cloud infrastructure cost math.`,
    `- [Web Stories](${SITE_URL}/stories/): Visual AMP summaries of top SaaS and AI benchmarks.`,
    `- [ToolValueLab Images](https://images.toolvaluelab.com/): Free 100% browser-local image compressor, converter, PDF, and exam photo/signature resizer.`,
    `- [Editorial Standards](${SITE_URL}/editorial-standards/): Testing and pricing verification methodology.`,
    '',
    '## Published Benchmarks & Guides',
    ...posts.slice(0, 40).map((p) => {
      const title = stripHtml(p.title.rendered).replace(/\s+/g, ' ').trim();
      const desc = stripHtml(p.excerpt.rendered || '').replace(/\s+/g, ' ').trim().slice(0, 160);
      return `- [${title}](${SITE_URL}${postPath(p)}): ${desc}`;
    }),
  ];

  return new Response(lines.join('\n') + '\n', {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
