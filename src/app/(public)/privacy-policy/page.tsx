import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy — ToolValueLab',
  description:
    'How ToolValueLab collects, uses, and protects information, including Google AdSense advertising cookies, analytics, and your privacy rights.',
  alternates: { canonical: `${SITE_URL}/privacy-policy/` },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="cms-page cms-privacy-policy">
      <div className="container form-page">
        <h1>Privacy Policy</h1>
        <p>
          <strong>Effective Date:</strong> December 17, 2026
        </p>
        <p>
          ToolValueLab (<code>https://toolvaluelab.com</code>) respects your privacy. This Privacy Policy
          explains what information is collected when you visit ToolValueLab, how it is used, and the
          choices available to you.
        </p>

        <h2>1. Information We Collect</h2>
        <ul>
          <li>
            <strong>Information You Voluntarily Provide:</strong> When you submit our{' '}
            <Link href="/contact/">Contact form</Link> or subscribe to updates, we process the name,
            email address, and message you submit solely to respond to your inquiry.
          </li>
          <li>
            <strong>Log &amp; Usage Data:</strong> Standard server and analytics metadata such as browser
            type, device category, referring page, and pages viewed may be collected in aggregate to
            measure site performance and fix broken links.
          </li>
          <li>
            <strong>Browser-Local Image Tools:</strong> Our companion tools at{' '}
            <a href="https://images.toolvaluelab.com/">images.toolvaluelab.com</a> process images and PDFs
            locally inside your browser; your files are not uploaded to ToolValueLab servers.
          </li>
        </ul>

        <h2>2. Cookies &amp; Google AdSense</h2>
        <p>
          ToolValueLab may display advertisements served by <strong>Google AdSense</strong> and
          third-party ad partners.
        </p>
        <ul>
          <li>
            Third-party vendors, including Google, use cookies to serve ads based on a user&apos;s prior
            visits to this website or other websites.
          </li>
          <li>
            Google&apos;s use of advertising cookies enables it and its partners to serve ads to users
            based on their visit to ToolValueLab and/or other sites on the Internet.
          </li>
          <li>
            You may opt out of personalized advertising by visiting{' '}
            <a href="https://adssettings.google.com/" rel="noopener noreferrer" target="_blank">
              Google Ads Settings
            </a>{' '}
            or learn more about how Google uses data at{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              rel="noopener noreferrer"
              target="_blank"
            >
              Google Advertising Privacy &amp; Terms
            </a>
            .
          </li>
        </ul>

        <h2>3. Third-Party Links</h2>
        <p>
          Our software comparisons, pricing guides, and benchmarks link to third-party SaaS vendors,
          documentation, and external tools. We are not responsible for the privacy practices or
          content of external websites.
        </p>

        <h2>4. Your Privacy Rights &amp; Children&apos;s Privacy</h2>
        <p>
          Depending on your jurisdiction (including GDPR and CCPA), you may request access, correction,
          or deletion of personal contact information you have submitted to us. ToolValueLab is not
          directed at children under 13, and we do not knowingly collect personal data from children.
        </p>

        <h2>5. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy, please reach out via our{' '}
          <Link href="/contact/">Contact page</Link>.
        </p>
      </div>
    </article>
  );
}
