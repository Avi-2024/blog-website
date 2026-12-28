import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'About ToolValueLab — Independent SaaS & AI Benchmarks',
  description:
    'Learn about ToolValueLab: our independent software research methodology, 2026 SaaS pricing verification process, and browser-local developer tools.',
  alternates: { canonical: `${SITE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <article className="cms-page cms-about">
      <div className="container form-page">
        <h1>About ToolValueLab</h1>
        <p>
          <strong>ToolValueLab</strong> (<code>https://toolvaluelab.com</code>) is an independent
          software research and developer-tooling publication built to help engineering teams,
          founders, and small businesses evaluate AI tools, cloud hosting, and SaaS pricing with
          transparent numbers instead of marketing hype.
        </p>

        <h2>What We Publish</h2>
        <ul>
          <li>
            <strong>Real Unit-Economics Comparisons:</strong> We model actual monthly bills across
            realistic seat counts, bandwidth tiers, API events, and storage overages so teams can
            spot hidden pricing cliffs before migrating.
          </li>
          <li>
            <strong>Hands-On Developer &amp; AI Benchmarks:</strong> From Next.js hosting and
            serverless databases to AI coding assistants and workflow automation platforms, our
            guides document trade-offs, setup friction, and lock-in risks.
          </li>
          <li>
            <strong>Free Browser-Local Utilities:</strong> Through{' '}
            <a href="https://images.toolvaluelab.com/">ToolValueLab Images</a>, we provide free
            client-side image compression, format conversion, and document tools that process files
            entirely inside your browser without server uploads.
          </li>
        </ul>

        <h2>Editorial Independence</h2>
        <p>
          Every comparison and benchmark follows our{' '}
          <Link href="/editorial-standards/">Editorial Standards</Link>. Vendors cannot pay to alter
          our comparison tables, pricing notes, or verdicts. All pricing pages and official
          documentation are checked and dated directly on each article.
        </p>

        <h2>Contact &amp; Corrections</h2>
        <p>
          If you spot an outdated pricing tier, API quota change, or broken link, please reach out
          via our <Link href="/contact/">Contact page</Link> or review our{' '}
          <Link href="/privacy-policy/">Privacy Policy</Link> and{' '}
          <Link href="/terms-conditions/">Terms &amp; Conditions</Link>.
        </p>
      </div>
    </article>
  );
}
