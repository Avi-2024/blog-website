import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Disclaimer — ToolValueLab',
  description:
    'Editorial, pricing accuracy, advertising, and third-party software disclaimer for ToolValueLab.',
  alternates: { canonical: `${SITE_URL}/disclaimer/` },
};

export default function DisclaimerPage() {
  return (
    <article className="cms-page cms-disclaimer">
      <div className="container form-page">
        <h1>Disclaimer</h1>
        <p>
          <strong>Effective Date:</strong> December 17, 2026
        </p>

        <h2>1. Editorial &amp; Technical Accuracy</h2>
        <p>
          ToolValueLab publishes independent software benchmarks, developer tooling comparisons, and
          SaaS pricing breakdowns. Every guide reflects verified documentation and pricing available
          as of its publication or update date, as outlined in our{' '}
          <Link href="/editorial-standards/">Editorial Standards</Link>. Because cloud and SaaS
          vendors adjust tiers, usage quotas, and enterprise terms over time, no warranty is made
          regarding real-time accuracy after publication.
        </p>

        <h2>2. No Professional Advice</h2>
        <p>
          Content on ToolValueLab does not constitute legal, compliance, tax, financial, or
          security-certification advice. Consult qualified professionals before relying on compliance
          or financial summaries for production systems.
        </p>

        <h2>3. Advertising &amp; External Links</h2>
        <p>
          ToolValueLab may display advertisements (including Google AdSense) to support free editorial
          research and browser-local utilities. Advertising relationships never dictate our benchmark
          scores, pros/cons, or editorial recommendations.
        </p>

        <h2>4. Corrections</h2>
        <p>
          Spot an outdated pricing tier or technical change? Let our editorial team know via the{' '}
          <Link href="/contact/">Contact page</Link>.
        </p>
      </div>
    </article>
  );
}
