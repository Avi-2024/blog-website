import { assertPublic, getPostBySlug, resolveRedirect } from '@/lib/content';
import { shouldBlockIndexing } from '@/lib/indexing';
import { isIndexable } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import { buildWebStory, renderAmpStoryHtml } from '@/lib/web-story';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, { params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post || !(await assertPublic(post.id))) {
    const redirectTarget = await resolveRedirect(slug);
    if (redirectTarget) {
      return new Response(null, {
        status: 301,
        headers: { Location: `/stories${redirectTarget}` },
      });
    }
    return new Response('Story not found', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  const articleCanonical = `${SITE_URL}${new URL(post.link).pathname}`;
  const noindex = shouldBlockIndexing() || !isIndexable(post, articleCanonical);
  const story = buildWebStory(post);
  const html = renderAmpStoryHtml(story, { noindex });

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600',
      ...(noindex ? { 'X-Robots-Tag': 'noindex, nofollow' } : {}),
    },
  });
}
