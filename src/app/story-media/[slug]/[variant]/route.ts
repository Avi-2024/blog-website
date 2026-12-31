import { assertPublic, categoriesOf, getPostBySlug } from '@/lib/content';
import { isStoryMediaVariant, renderStoryPlateJpeg } from '@/lib/story-media';

type Props = { params: Promise<{ slug: string; variant: string }> };

export async function GET(_request: Request, { params }: Props) {
  const { slug, variant } = await params;
  if (!isStoryMediaVariant(variant)) {
    return new Response('Not found', { status: 404 });
  }

  const post = await getPostBySlug(slug);
  if (!post || !(await assertPublic(post.id))) {
    return new Response('Not found', { status: 404 });
  }

  const primaryCategory = categoriesOf(post)[0]?.slug;
  const image = await renderStoryPlateJpeg(post.slug, primaryCategory, variant);

  return new Response(new Uint8Array(image), {
    status: 200,
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800',
      'X-Robots-Tag': 'noindex, noarchive',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
