import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { categoriesOf, getAllPosts } from '@/lib/content';
import { publishedDate, stripHtml } from '@/lib/editorial';
import { shouldBlockIndexing } from '@/lib/indexing';
import { isIndexable } from '@/lib/seo';
import { SITE_NAME, SITE_URL } from '@/lib/site';

export const revalidate = 300;

export function generateMetadata(): Metadata {
  return {
    title: { absolute: `Web Stories — Visual SaaS & AI Summaries | ${SITE_NAME}` },
    description:
      'Swipeable 6-slide visual benchmark Web Stories covering AI coding assistants, vector databases, privacy analytics, and cloud pricing.',
    alternates: { canonical: `${SITE_URL}/stories/` },
    robots: shouldBlockIndexing() ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: `Web Stories — Visual SaaS & AI Summaries | ${SITE_NAME}`,
      description:
        'Swipeable 6-slide visual benchmark Web Stories covering AI coding assistants, vector databases, privacy analytics, and cloud pricing.',
      url: `${SITE_URL}/stories/`,
      type: 'website',
      siteName: SITE_NAME,
    },
  };
}

export default async function WebStoriesHubPage() {
  const posts = (await getAllPosts()).filter(post =>
    isIndexable(post, `${SITE_URL}${new URL(post.link).pathname}`)
  );

  return (
    <div className="container stories-hub">
      <header className="home-hero" aria-labelledby="stories-hub-title">
        <p className="home-hero-eyebrow">AMP WEB STORIES · QUICK BENCHMARKS</p>
        <h1 id="stories-hub-title">Visual SaaS &amp; AI Web Stories</h1>
        <p>
          60-second swipeable visual summaries of our software cost breakdowns, stack comparisons, and developer engineering checklists.
        </p>
        <nav className="home-topic-links" aria-label="Explore articles">
          <Link href="/">All Full Guides</Link>
          <Link href="/category/ai-tools/">AI Tools</Link>
          <Link href="/category/software-reviews/">Software Reviews</Link>
          <Link href="/category/cloud-hosting/">Cloud &amp; Hosting</Link>
        </nav>
      </header>

      <div className="stories-grid">
        {posts.map(post => {
          const title = stripHtml(post.title.rendered);
          const category = stripHtml(categoriesOf(post)[0]?.name || 'Benchmark');
          const posterSrc = `/story-media/${encodeURIComponent(post.slug)}/poster/`;
          const storyHref = `/stories/${encodeURIComponent(post.slug)}/`;
          const articleHref = `/${encodeURIComponent(post.slug)}/`;

          return (
            <article key={post.id} className="story-hub-card">
              <a href={storyHref} className="story-poster-link">
                <Image
                  src={posterSrc}
                  alt={title}
                  width={720}
                  height={960}
                  unoptimized
                  loading="lazy"
                />
                <div className="story-poster-overlay">
                  <span className="story-poster-cat">{category}</span>
                  <h2>{title}</h2>
                  <small>{publishedDate(post.date)} · 6 Slides</small>
                </div>
              </a>
              <div className="story-card-actions">
                <a href={storyHref} className="story-pill-primary">
                  Open Story
                </a>
                <Link href={articleHref} className="story-pill-secondary">
                  Full Guide
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
