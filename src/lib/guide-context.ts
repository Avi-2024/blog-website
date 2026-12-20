// Slugs refer to published CMS posts. Resolve them at render time so retired posts drop out.
type Guide = {
  related: string[];
  question?: string;
  answer?: string;
  sources?: {url: string; label: string}[];
};

export const guides: Partial<Record<string, Guide>> = {
  "trigger-dev-vs-inngest-vs-bullmq-background-jobs-2026": {
    "related": [
      "n8n-vs-make-vs-zapier-automation-costs-2026",
      "upstash-redis-vs-valkey-serverless-rate-limiting-cost-2026"
    ],
    "question": "How should you compare background job costs?",
    "answer": "Start with one real job. Count retries, time spent waiting and active execution time separately. For a self-hosted queue, include worker capacity and the cost of operating Redis.",
    "sources": [
      {
        "url": "https://trigger.dev/pricing",
        "label": "Trigger.dev pricing"
      },
      {
        "url": "https://www.inngest.com/pricing",
        "label": "Inngest pricing"
      },
      {
        "url": "https://docs.bullmq.io/",
        "label": "BullMQ documentation"
      }
    ]
  },
  "playwright-vs-cypress-ci-parallel-testing-cost-2026": {
    "related": [
      "cursor-vs-github-copilot-2026",
      "cursor-rules-vs-windsurf-rules-monorepo-guide-2026"
    ],
    "question": "Does doubling CI runners halve the bill?",
    "answer": "Two parallel runners can finish sooner while using the same total runner minutes. Compare elapsed time and billed minutes separately, including setup time on each runner.",
    "sources": [
      {
        "url": "https://playwright.dev/docs/test-sharding",
        "label": "Playwright sharding"
      },
      {
        "url": "https://docs.cypress.io/cloud/features/smart-orchestration/parallelization",
        "label": "Cypress parallelization"
      }
    ]
  },
  "stripe-vs-paddle-vs-lemon-squeezy-saas-merchant-fees-2026": {
    "related": [
      "resend-vs-postmark-vs-aws-ses-saas-transactional-email-2026",
      "hubspot-vs-pipedrive-vs-zoho-crm-five-person-team-2026"
    ],
    "question": "How much does the fixed fee matter?",
    "answer": "A hypothetical $0.50 fee takes 5% of a $10 sale and 0.5% of a $100 sale. Compare providers at your actual order value and check which tax responsibilities each contract covers.",
    "sources": [
      {
        "url": "https://stripe.com/pricing",
        "label": "Stripe fees"
      },
      {
        "url": "https://www.paddle.com/pricing",
        "label": "Paddle fees"
      },
      {
        "url": "https://www.lemonsqueezy.com/pricing",
        "label": "Lemon Squeezy fees"
      }
    ]
  },
  "upstash-redis-vs-valkey-serverless-rate-limiting-cost-2026": {
    "related": [
      "nextjs-static-export-vs-isr-vercel-bandwidth-2026",
      "supabase-vs-firebase-pricing-vector-comparison-2026"
    ],
    "question": "How many operations will a rate limiter use?",
    "answer": "Multiply requests by the operations your limiter performs per request. For example, two operations on each of 100,000 requests produce 200,000 operations before retries. Check how your provider counts those operations.",
    "sources": [
      {
        "url": "https://upstash.com/pricing/redis",
        "label": "Upstash Redis pricing"
      },
      {
        "url": "https://valkey.io/",
        "label": "Valkey project"
      }
    ]
  },
  "sentry-vs-axiom-vs-better-stack-nextjs-logging-cost-2026": {
    "related": [
      "posthog-vs-plausible-vs-umami-privacy-analytics-2026",
      "nextjs-static-export-vs-isr-vercel-bandwidth-2026"
    ],
    "question": "How much log data will you generate?",
    "answer": "At 10 requests per second and 2 KB of logs per request, a service produces about 1.73 GB per day before compression. Compare ingestion, retention and query charges separately.",
    "sources": [
      {
        "url": "https://sentry.io/pricing/",
        "label": "Sentry pricing"
      },
      {
        "url": "https://axiom.co/pricing",
        "label": "Axiom pricing"
      },
      {
        "url": "https://betterstack.com/pricing",
        "label": "Better Stack pricing"
      }
    ]
  },
  "clerk-vs-auth0-vs-better-auth-nextjs-pricing-2026": {
    "related": [
      "supabase-vs-firebase-pricing-vector-comparison-2026",
      "small-business-cybersecurity-checklist-2026"
    ],
    "question": "How do you compare authentication costs for 50,000 users?",
    "answer": "Count users who sign in during the billing period, then check how each plan defines an active user. Price business features such as single sign-on separately and include maintenance time for self-hosted authentication.",
    "sources": [
      {
        "url": "https://clerk.com/pricing",
        "label": "Clerk pricing"
      },
      {
        "url": "https://auth0.com/pricing",
        "label": "Auth0 pricing"
      },
      {
        "url": "https://www.better-auth.com/docs/introduction",
        "label": "Better Auth documentation"
      }
    ]
  },
  "resend-vs-postmark-vs-aws-ses-saas-transactional-email-2026": {
    "related": [
      "mailchimp-vs-brevo-vs-kit-small-business-email-marketing-2026",
      "stripe-vs-paddle-vs-lemon-squeezy-saas-merchant-fees-2026"
    ],
    "question": "What should you budget for 100,000 emails?",
    "answer": "Track monthly sends and peak hourly volume separately. Compare the plan minimum plus overages, then check whether retries, attachments and dedicated IPs add to the bill.",
    "sources": [
      {
        "url": "https://resend.com/pricing",
        "label": "Resend pricing"
      },
      {
        "url": "https://postmarkapp.com/pricing",
        "label": "Postmark pricing"
      },
      {
        "url": "https://aws.amazon.com/ses/pricing/",
        "label": "Amazon SES pricing"
      }
    ]
  },
  "posthog-vs-plausible-vs-umami-privacy-analytics-2026": {
    "related": [
      "sentry-vs-axiom-vs-better-stack-nextjs-logging-cost-2026",
      "browser-client-side-image-compression-vs-cloudinary-2026"
    ],
    "question": "Are pageviews and analytics events the same?",
    "answer": "One visit with three pageviews and two tracked clicks can generate five events. Use your own event mix when comparing a pageview allowance with an event allowance.",
    "sources": [
      {
        "url": "https://posthog.com/pricing",
        "label": "PostHog pricing"
      },
      {
        "url": "https://plausible.io/",
        "label": "Plausible plans"
      },
      {
        "url": "https://umami.is/pricing",
        "label": "Umami pricing"
      }
    ]
  },
  "browser-client-side-image-compression-vs-cloudinary-2026": {
    "related": [
      "cloudflare-r2-vs-aws-s3-egress-cost-calculator-2026",
      "nextjs-static-export-vs-isr-vercel-bandwidth-2026"
    ]
  },
  "nextjs-static-export-vs-isr-vercel-bandwidth-2026": {
    "related": [
      "vercel-vs-render-nextjs-hosting-2026",
      "cloudflare-r2-vs-aws-s3-egress-cost-calculator-2026"
    ]
  },
  "cloudflare-r2-vs-aws-s3-egress-cost-calculator-2026": {
    "related": [
      "nextjs-static-export-vs-isr-vercel-bandwidth-2026",
      "browser-client-side-image-compression-vs-cloudinary-2026"
    ]
  },
  "cursor-rules-vs-windsurf-rules-monorepo-guide-2026": {
    "related": [
      "cursor-vs-github-copilot-2026",
      "lovable-vs-bolt-new-vs-v0-ai-app-builders-2026"
    ],
    "question": "Where should monorepo rules live?",
    "answer": "Keep shared conventions at the repository root. Scope package-specific instructions to the files they apply to, then test one task in each package to catch conflicting rules.",
    "sources": [
      {
        "url": "https://cursor.com/docs/context/rules",
        "label": "Cursor rules documentation"
      },
      {
        "url": "https://docs.windsurf.com/windsurf/cascade/memories",
        "label": "Windsurf customization documentation"
      }
    ]
  },
  "pgvector-vs-pinecone-vs-qdrant-rag-cost-2026": {
    "related": [
      "supabase-vs-firebase-pricing-vector-comparison-2026",
      "perplexity-pro-vs-chatgpt-plus-vs-claude-research-2026"
    ],
    "question": "How much space does a vector take?",
    "answer": "A 1,536-dimensional vector stored as 32-bit floats uses 6,144 bytes. One million such vectors need about 6.14 GB before metadata, indexes and replicas.",
    "sources": [
      {
        "url": "https://github.com/pgvector/pgvector",
        "label": "pgvector documentation"
      },
      {
        "url": "https://www.pinecone.io/pricing/",
        "label": "Pinecone pricing"
      },
      {
        "url": "https://qdrant.tech/pricing/",
        "label": "Qdrant pricing"
      }
    ]
  },
  "notion-ai-vs-microsoft-copilot-productivity-roi-2026": {
    "related": [
      "microsoft-365-copilot-usage-metrics-october-2026",
      "clickup-vs-monday-vs-asana-small-teams-2026"
    ]
  },
  "supabase-vs-firebase-pricing-vector-comparison-2026": {
    "related": [
      "pgvector-vs-pinecone-vs-qdrant-rag-cost-2026",
      "clerk-vs-auth0-vs-better-auth-nextjs-pricing-2026"
    ]
  },
  "lovable-vs-bolt-new-vs-v0-ai-app-builders-2026": {
    "related": [
      "cursor-vs-github-copilot-2026",
      "vercel-vs-render-nextjs-hosting-2026"
    ]
  },
  "n8n-vs-make-vs-zapier-automation-costs-2026": {
    "related": [
      "zapier-vs-make-automation-costs-2026",
      "trigger-dev-vs-inngest-vs-bullmq-background-jobs-2026"
    ]
  },
  "perplexity-pro-vs-chatgpt-plus-vs-claude-research-2026": {
    "related": [
      "deepseek-v3-r1-vs-chatgpt-business-2026",
      "best-ai-tools-for-small-businesses-2026"
    ]
  },
  "deepseek-v3-r1-vs-chatgpt-business-2026": {
    "related": [
      "perplexity-pro-vs-chatgpt-plus-vs-claude-research-2026",
      "openai-gpt-6-cyber-access-business-impact-2026"
    ]
  },
  "cursor-vs-github-copilot-2026": {
    "related": [
      "cursor-rules-vs-windsurf-rules-monorepo-guide-2026",
      "openai-pierre-computer-acquisition-codex-2026",
      "playwright-vs-cypress-ci-parallel-testing-cost-2026"
    ]
  },
  "clickup-vs-monday-vs-asana-small-teams-2026": {
    "related": [
      "asana-vs-clickup-vs-trello-small-teams-2026",
      "notion-ai-vs-microsoft-copilot-productivity-roi-2026"
    ]
  },
  "asana-vs-clickup-vs-trello-small-teams-2026": {
    "related": [
      "clickup-vs-monday-vs-asana-small-teams-2026",
      "n8n-vs-make-vs-zapier-automation-costs-2026"
    ]
  },
  "mailchimp-vs-brevo-vs-kit-small-business-email-marketing-2026": {
    "related": [
      "resend-vs-postmark-vs-aws-ses-saas-transactional-email-2026",
      "hubspot-vs-pipedrive-vs-zoho-crm-five-person-team-2026"
    ]
  },
  "openai-pierre-computer-acquisition-codex-2026": {
    "related": [
      "cursor-vs-github-copilot-2026",
      "cursor-rules-vs-windsurf-rules-monorepo-guide-2026"
    ]
  },
  "openai-gpt-6-cyber-access-business-impact-2026": {
    "related": [
      "small-business-cybersecurity-checklist-2026",
      "deepseek-v3-r1-vs-chatgpt-business-2026"
    ]
  },
  "small-business-cybersecurity-checklist-2026": {
    "related": [
      "clerk-vs-auth0-vs-better-auth-nextjs-pricing-2026",
      "openai-gpt-6-cyber-access-business-impact-2026"
    ]
  },
  "zapier-vs-make-automation-costs-2026": {
    "related": [
      "n8n-vs-make-vs-zapier-automation-costs-2026",
      "asana-vs-clickup-vs-trello-small-teams-2026"
    ]
  },
  "vercel-vs-render-nextjs-hosting-2026": {
    "related": [
      "nextjs-static-export-vs-isr-vercel-bandwidth-2026",
      "supabase-vs-firebase-pricing-vector-comparison-2026"
    ]
  },
  "microsoft-365-copilot-usage-metrics-october-2026": {
    "related": [
      "notion-ai-vs-microsoft-copilot-productivity-roi-2026",
      "zoho-analytics-2026-ai-agents-update"
    ],
    "question": "How should you measure Copilot adoption?",
    "answer": "Divide active licensed users by eligible licensed users for the same reporting period. If 60 of 100 eligible users were active, adoption was 60%. To measure productivity, compare time and quality on a repeatable task.",
    "sources": [
      {
        "url": "https://learn.microsoft.com/en-us/microsoft-365/admin/activity-reports/microsoft-365-copilot-usage?view=o365-worldwide",
        "label": "Microsoft 365 Copilot usage report"
      }
    ]
  },
  "hubspot-vs-pipedrive-vs-zoho-crm-five-person-team-2026": {
    "related": [
      "mailchimp-vs-brevo-vs-kit-small-business-email-marketing-2026",
      "zoho-analytics-2026-ai-agents-update"
    ]
  },
  "zoho-analytics-2026-ai-agents-update": {
    "related": [
      "hubspot-vs-pipedrive-vs-zoho-crm-five-person-team-2026",
      "microsoft-365-copilot-usage-metrics-october-2026"
    ],
    "question": "Which Zoho Analytics AI feature should you test first?",
    "answer": "Start with one question whose answer you already know, such as last month’s sales by region. Compare the returned totals, filters and date range with your existing report before evaluating plan limits or upgrading.",
    "sources": [
      {
        "url": "https://www.zoho.com/analytics/pricing.html",
        "label": "Zoho Analytics plan comparison"
      }
    ]
  },
  "best-ai-tools-for-small-businesses-2026": {
    "related": [
      "perplexity-pro-vs-chatgpt-plus-vs-claude-research-2026",
      "notion-ai-vs-microsoft-copilot-productivity-roi-2026"
    ]
  }
};
