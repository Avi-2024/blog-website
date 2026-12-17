import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Terms & Conditions — ToolValueLab',
  description:
    'Terms and conditions governing the use of ToolValueLab software benchmarks, pricing comparisons, and developer guides.',
  alternates: { canonical: `${SITE_URL}/terms-conditions/` },
};

export default function TermsConditionsPage() {
  return (
    <article className="cms-page cms-terms-conditions">
      <div className="container form-page">
        <h1>Terms &amp; Conditions</h1>
        <p>
          <strong>Effective Date:</strong> December 17, 2026
        </p>
        <p>
          By accessing or using ToolValueLab (<code>https://toolvaluelab.com</code>), you agree to be
          bound by these Terms &amp; Conditions. If you do not agree with any part of these terms,
          please discontinue use of the website.
        </p>

        <h2>1. Informational &amp; Educational Purpose</h2>
        <p>
          All articles, benchmarks, cost calculators, and SaaS comparisons published on ToolValueLab are
          provided for general informational and educational purposes. While we verify vendor pricing
          and technical documentation at the time of publication, software vendors frequently update
          plans, API limits, and terms. Always confirm current pricing on the official vendor website
          before making purchasing or architectural decisions.
        </p>

        <h2>2. Intellectual Property</h2>
        <p>
          Unless otherwise noted, original articles, comparison tables, visual assets, and site code on
          ToolValueLab are the intellectual property of ToolValueLab. Product names, logos, and
          trademarks mentioned in reviews belong to their respective owners and are used for
          identification and commentary purposes only.
        </p>

        <h2>3. Acceptable Use</h2>
        <ul>
          <li>Do not attempt to disrupt, overload, or bypass security controls on this website.</li>
          <li>Do not republish full articles without attribution and a canonical source link.</li>
        </ul>

        <h2>4. Limitation of Liability</h2>
        <p>
          ToolValueLab is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis.
          ToolValueLab shall not be liable for any direct, indirect, incidental, or consequential
          damages arising from your reliance on information, pricing estimates, or third-party links
          featured on this site.
        </p>

        <h2>5. Updates &amp; Contact</h2>
        <p>
          We may update these Terms &amp; Conditions from time to time. Questions or corrections can
          be sent via our <Link href="/contact/">Contact page</Link>. See also our{' '}
          <Link href="/privacy-policy/">Privacy Policy</Link> and{' '}
          <Link href="/disclaimer/">Disclaimer</Link>.
        </p>
      </div>
    </article>
  );
}
