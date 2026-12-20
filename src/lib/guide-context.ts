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
    ],
    "question": "When should you compress an image in the browser?",
    "answer": "Compress locally when you need a smaller file before upload. For example, shrinking a 4 MB photo to 500 KB cuts the initial transfer by 87.5%. Consider a hosted image service when you also need multiple sizes for different screens.",
    "sources": [
      {
        "url": "https://toolvaluelab.com/image-compression-benchmark/",
        "label": "JPEG vs WebP vs AVIF test data"
      },
      {
        "url": "https://cloudinary.com/documentation/responsive_images",
        "label": "Cloudinary responsive images"
      }
    ]
  },
  "nextjs-static-export-vs-isr-vercel-bandwidth-2026": {
    "related": [
      "vercel-vs-render-nextjs-hosting-2026",
      "cloudflare-r2-vs-aws-s3-egress-cost-calculator-2026"
    ],
    "question": "When is a static export enough for a Next.js site?",
    "answer": "Choose a static export if a new build can handle each content update. Choose incremental static regeneration (ISR) when published pages need to refresh between builds. Estimate rebuild frequency and traffic before predicting savings.",
    "sources": [
      {
        "url": "https://nextjs.org/docs/app/guides/static-exports",
        "label": "Next.js static exports"
      },
      {
        "url": "https://nextjs.org/docs/app/guides/incremental-static-regeneration",
        "label": "Next.js ISR guide"
      }
    ]
  },
  "cloudflare-r2-vs-aws-s3-egress-cost-calculator-2026": {
    "related": [
      "nextjs-static-export-vs-isr-vercel-bandwidth-2026",
      "browser-client-side-image-compression-vs-cloudinary-2026"
    ],
    "question": "How much data will visitors download from object storage?",
    "answer": "Multiply the average file size by the number of downloads that reach storage. For example, 50,000 downloads of a 2 MB file total 100 GB in decimal units. Check caching, request charges and destination-specific transfer rates separately.",
    "sources": [
      {
        "url": "https://developers.cloudflare.com/r2/pricing/",
        "label": "Cloudflare R2 pricing"
      },
      {
        "url": "https://aws.amazon.com/s3/pricing/",
        "label": "Amazon S3 pricing"
      }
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
    ],
    "question": "How do you measure whether an AI workspace pays for itself?",
    "answer": "Time the same recurring task in Notion AI and Microsoft Copilot, including corrections. Saving 15 minutes on each of 12 monthly reports returns three hours. Compare the value of that time with the extra subscription cost.",
    "sources": [
      {
        "url": "https://www.notion.com/en-gb/pricing",
        "label": "Notion plans"
      }
    ]
  },
  "supabase-vs-firebase-pricing-vector-comparison-2026": {
    "related": [
      "pgvector-vs-pinecone-vs-qdrant-rag-cost-2026",
      "clerk-vs-auth0-vs-better-auth-nextjs-pricing-2026"
    ],
    "question": "How do you compare Supabase and Firebase for a growing app?",
    "answer": "Model a typical session with actual reads, writes, storage and downloads. Then repeat at peak traffic. If the app uses vector search, add a representative query and record latency and cost separately.",
    "sources": [
      {
        "url": "https://firebase.google.com/docs/firestore/pricing",
        "label": "Firestore billing"
      },
      {
        "url": "https://supabase.com/docs/guides/platform/billing-on-supabase",
        "label": "Supabase billing"
      }
    ]
  },
  "lovable-vs-bolt-new-vs-v0-ai-app-builders-2026": {
    "related": [
      "cursor-vs-github-copilot-2026",
      "vercel-vs-render-nextjs-hosting-2026"
    ],
    "question": "How do you test an AI app builder before committing?",
    "answer": "Give Lovable, Bolt.new and v0 the same small project, such as a booking form with validation. Then change a field and export the project. Compare how much manual work it takes to run and maintain each result.",
    "sources": [
      {
        "url": "https://docs.lovable.dev/integrations/github",
        "label": "Lovable GitHub sync"
      }
    ]
  },
  "n8n-vs-make-vs-zapier-automation-costs-2026": {
    "related": [
      "zapier-vs-make-automation-costs-2026",
      "trigger-dev-vs-inngest-vs-bullmq-background-jobs-2026"
    ],
    "question": "What should you count when comparing three automation platforms?",
    "answer": "Map one workflow from trigger to completion. Record executions, steps, retries and any hosting work. Match those counts to each plan’s billing unit before comparing n8n, Make and Zapier.",
    "sources": [
      {
        "url": "https://n8n.io/pricing/",
        "label": "n8n execution pricing"
      },
      {
        "url": "https://help.make.com/credits",
        "label": "Make credit usage"
      },
      {
        "url": "https://help.zapier.com/hc/en-us/articles/8496196837261-How-is-task-usage-measured-in-Zapier",
        "label": "Zapier task counting"
      }
    ]
  },
  "perplexity-pro-vs-chatgpt-plus-vs-claude-research-2026": {
    "related": [
      "deepseek-v3-r1-vs-chatgpt-business-2026",
      "best-ai-tools-for-small-businesses-2026"
    ],
    "question": "How do you test an AI research assistant for accuracy?",
    "answer": "Ask each assistant the same question with a cutoff date. Open the original sources and mark each claim supported, contradicted or unverified. Track how long you spend correcting the answer before choosing a subscription.",
    "sources": [
      {
        "url": "https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt",
        "label": "ChatGPT deep research sources"
      }
    ]
  },
  "deepseek-v3-r1-vs-chatgpt-business-2026": {
    "related": [
      "perplexity-pro-vs-chatgpt-plus-vs-claude-research-2026",
      "openai-gpt-6-cyber-access-business-impact-2026"
    ],
    "question": "How should a business compare DeepSeek and ChatGPT?",
    "answer": "Test both on a small set of anonymized tasks with known answers. Score accuracy, revision time and cost per accepted result. A cheaper response can cost more overall if staff need to rewrite it.",
    "sources": [
      {
        "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices/",
        "label": "OpenAI evaluation methods"
      }
    ]
  },
  "cursor-vs-github-copilot-2026": {
    "related": [
      "cursor-rules-vs-windsurf-rules-monorepo-guide-2026",
      "openai-pierre-computer-acquisition-codex-2026",
      "playwright-vs-cypress-ci-parallel-testing-cost-2026"
    ],
    "question": "What makes a useful Cursor versus GitHub Copilot trial?",
    "answer": "Start from the same commit and ask each assistant to fix one reproducible bug. Run the same tests and compare review time, unrelated changes and follow-up edits. Repeat with a refactor to see whether the result holds.",
    "sources": [
      {
        "url": "https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/copilot-code-review",
        "label": "GitHub Copilot code review"
      }
    ]
  },
  "clickup-vs-monday-vs-asana-small-teams-2026": {
    "related": [
      "asana-vs-clickup-vs-trello-small-teams-2026",
      "notion-ai-vs-microsoft-copilot-productivity-roi-2026"
    ],
    "question": "Which project tool makes reporting easier for a small team?",
    "answer": "Build one weekly status report in ClickUp, monday.com and Asana. Include overdue work, owners and blockers. Have a teammate update a deadline and check whether the report stays accurate without manual copying.",
    "sources": [
      {
        "url": "https://help.asana.com/s/article/share-project-updates",
        "label": "Asana project updates"
      }
    ]
  },
  "asana-vs-clickup-vs-trello-small-teams-2026": {
    "related": [
      "clickup-vs-monday-vs-asana-small-teams-2026",
      "n8n-vs-make-vs-zapier-automation-costs-2026"
    ],
    "question": "How can a team tell if a simple task board is enough?",
    "answer": "Try moving one client request from intake through review to delivery. If a board makes the owner and next action obvious, keep it simple. If handoffs stall, test dependencies and approval reminders in each tool.",
    "sources": [
      {
        "url": "https://help.clickup.com/hc/en-us/articles/12305064244247-Create-Dependency-Relationships-in-views",
        "label": "ClickUp dependencies"
      }
    ]
  },
  "mailchimp-vs-brevo-vs-kit-small-business-email-marketing-2026": {
    "related": [
      "resend-vs-postmark-vs-aws-ses-saas-transactional-email-2026",
      "hubspot-vs-pipedrive-vs-zoho-crm-five-person-team-2026"
    ],
    "question": "What numbers do you need to compare email marketing plans?",
    "answer": "Start with active subscribers and monthly sends. A list of 2,000 people receiving four campaigns generates 8,000 sends before welcome sequences or reminders. Add those automated emails and check how each provider counts contacts.",
    "sources": [
      {
        "url": "https://mailchimp.com/help/about-mailchimp-pricing-plans/",
        "label": "Mailchimp contacts and send limits"
      }
    ]
  },
  "openai-pierre-computer-acquisition-codex-2026": {
    "related": [
      "cursor-vs-github-copilot-2026",
      "cursor-rules-vs-windsurf-rules-monorepo-guide-2026"
    ],
    "question": "Should a team change its code review process after an acquisition announcement?",
    "answer": "Keep the current review process until a released integration solves a specific problem. Try it on a small repository first and check whether reviewers can still follow comments, inspect changes and approve the right revision.",
    "sources": [
      {
        "url": "https://docs.github.com/en/pull-requests/get-started/reviewing-pull-requests-quickstart",
        "label": "GitHub pull request reviews"
      }
    ]
  },
  "openai-gpt-6-cyber-access-business-impact-2026": {
    "related": [
      "small-business-cybersecurity-checklist-2026",
      "deepseek-v3-r1-vs-chatgpt-business-2026"
    ],
    "question": "How can a business check eligibility for GPT-6 Cyber?",
    "answer": "Read the access conditions in OpenAI’s announcement, then ask your workspace administrator to confirm availability for your organization. Record the approved scope and data handling rules before planning a pilot.",
    "sources": [
      {
        "url": "https://openai.com/index/introducing-gpt-6-cyber/",
        "label": "OpenAI access announcement"
      }
    ]
  },
  "small-business-cybersecurity-checklist-2026": {
    "related": [
      "clerk-vs-auth0-vs-better-auth-nextjs-pricing-2026",
      "openai-gpt-6-cyber-access-business-impact-2026"
    ],
    "question": "Where should a small business start its security checklist?",
    "answer": "List the accounts and systems needed to keep serving customers. Assign an owner to each, review administrator access and schedule a test restore of an important backup. Record the result and who will fix any gaps.",
    "sources": [
      {
        "url": "https://www.nist.gov/publications/nist-cybersecurity-framework-20-small-business-quick-start-guide",
        "label": "NIST small business guide"
      }
    ]
  },
  "zapier-vs-make-automation-costs-2026": {
    "related": [
      "n8n-vs-make-vs-zapier-automation-costs-2026",
      "asana-vs-clickup-vs-trello-small-teams-2026"
    ],
    "question": "How do retries affect a Zapier versus Make cost estimate?",
    "answer": "For 1,000 orders with three actions each, the baseline is 3,000 actions. If 50 orders repeat two actions, add 100 more. Check which of those 3,100 actions each provider bills under your plan.",
    "sources": [
      {
        "url": "https://help.zapier.com/hc/en-us/articles/8496196837261-How-is-task-usage-measured-in-Zapier",
        "label": "Zapier task counting"
      },
      {
        "url": "https://help.make.com/credits",
        "label": "Make credit usage"
      }
    ]
  },
  "vercel-vs-render-nextjs-hosting-2026": {
    "related": [
      "nextjs-static-export-vs-isr-vercel-bandwidth-2026",
      "supabase-vs-firebase-pricing-vector-comparison-2026"
    ],
    "question": "What should you test before choosing Vercel or Render?",
    "answer": "Deploy the same Next.js commit to both services. Compare a cached page, a dynamic route and a fresh deployment in the same region. Include background jobs, bandwidth and idle costs in your monthly estimate.",
    "sources": [
      {
        "url": "https://render.com/docs/deploy-nextjs-app",
        "label": "Next.js on Render"
      },
      {
        "url": "https://vercel.com/docs/pricing",
        "label": "Vercel pricing"
      }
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
    ],
    "question": "What does a five-person CRM really cost?",
    "answer": "Add five paid seats, required add-ons and onboarding. For example, a $20 monthly seat plus a one-time $300 setup fee totals $1,500 for five people in year one before taxes and extras. Check which roles actually need paid seats.",
    "sources": [
      {
        "url": "https://www.zoho.com/crm/help/complete-feature-list.html",
        "label": "Zoho CRM edition comparison"
      }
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
    ],
    "question": "Which AI tool should a small business try first?",
    "answer": "Pick one frequent task with a clear success measure, such as drafting replies to common customer questions. Test ten anonymized examples, count how many need corrections and compare total review time with your current process.",
    "sources": [
      {
        "url": "https://developers.openai.com/api/docs/guides/evaluation-best-practices/",
        "label": "OpenAI evaluation methods"
      }
    ]
  }
};
