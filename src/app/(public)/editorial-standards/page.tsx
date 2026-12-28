import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Editorial Standards — ToolValueLab',
  description:
    'How ToolValueLab researches software pricing, tests developer tools, verifies sources, and handles corrections and advertising.',
  alternates: { canonical: `${SITE_URL}/editorial-standards/` },
};

export default function EditorialStandardsPage() {
  return (
    <article className="cms-page cms-editorial-standards">
      <div className="container form-page">
        <h1>Editorial Standards &amp; Methodology</h1>
        <p>
          <strong>Last Updated:</strong> December 28, 2026
        </p>
        <p>
          ToolValueLab is committed to accurate, verifiable, and practical software coverage. Every
          comparison, pricing guide, and technical walkthrough follows a consistent verification
          checklist before publication.
        </p>

        <h2>1. Primary-Source Pricing Verification</h2>
        <ul>
          <li>
            We verify all plan names, seat rates, free-tier quotas, and overage rules directly from
            official vendor pricing pages and documentation.
          </li>
          <li>
            Every article states the date pricing was checked and separates public list rates from
            enterprise custom quotes or regional tax differences.
          </li>
        </ul>

        <h2>2. Clear Limitations &amp; Decision Criteria</h2>
        <p>
          No single SaaS product wins for every team. Our guides explicitly highlight who should
          avoid a tool, migration lock-in risks, and concrete break-even thresholds (for example,
          when self-hosting on a VPS beats managed PaaS or when client-side compression cuts CDN
          bills).
        </p>

        <h2>3. Advertising &amp; Conflict-of-Interest Policy</h2>
        <p>
          ToolValueLab may display automated advertisements (such as Google AdSense) to fund
          ongoing research and free utilities. Advertising never influences tool rankings,
          methodology, or editorial verdicts. See our <Link href="/disclaimer/">Disclaimer</Link>{' '}
          for full details.
        </p>

        <h2>4. Corrections &amp; Updates</h2>
        <p>
          Cloud and AI vendors update pricing frequently. When a reader or vendor notifies us of a
          verified pricing or specification change via our <Link href="/contact/">Contact page</Link>
          , we review primary documentation and update the guide promptly.
        </p>
      </div>
    </article>
  );
}
