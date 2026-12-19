import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function loadEnvLocal(rootDir) {
  const envPath = path.join(rootDir, '.env.local');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

function getTodayIst() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
}

function ipv4Request(urlStr, { method = 'GET', headers = {}, body = null } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        method,
        family: 4,
        headers: {
          'User-Agent': 'ToolValueLab-Syndicator/1.0',
          ...headers,
          ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
        },
        timeout: 15000,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => resolve({ status: res.statusCode || 0, body: data }));
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error(`Request timeout for ${urlStr}`));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

export function htmlToMarkdown(html) {
  let md = String(html || '');

  // Tables -> Markdown tables
  md = md.replace(/<table[\s\S]*?<\/table>/gi, (tableHtml) => {
    const rows = [...tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
      [...m[1].matchAll(/<(?:th|td)[^>]*>([\s\S]*?)<\/(?:th|td)>/gi)].map((c) =>
        decodeEntities(c[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).replace(/\|/g, '\\|')
      )
    );
    if (!rows.length) return '';
    const header = `| ${rows[0].join(' | ')} |`;
    const sep = `| ${rows[0].map(() => '---').join(' | ')} |`;
    const body = rows.slice(1).map((r) => `| ${r.join(' | ')} |`);
    return `\n\n${[header, sep, ...body].join('\n')}\n\n`;
  });

  md = md
    .replace(/<hr\s*\/?>/gi, '\n\n---\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, t) => `\n\n## ${t.replace(/<[^>]+>/g, '').trim()}\n\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, t) => `\n\n### ${t.replace(/<[^>]+>/g, '').trim()}\n\n`)
    .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, text) => `[${text.replace(/<[^>]+>/g, '').trim()}](${href})`)
    .replace(/<(?:strong|b)[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**')
    .replace(/<(?:em|i)[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*')
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, t) => `\n- ${t.replace(/<[^>]+>/g, '').trim()}`)
    .replace(/<\/?(?:ul|ol|thead|tbody)[^>]*>/gi, '\n')
    .replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, '\n\n$1\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  return decodeEntities(md).replace(/\n{3,}/g, '\n\n').trim();
}

function buildTags(site, categorySlugs = []) {
  const map = {
    'ai-tools': 'ai',
    'software-reviews': 'saas',
    'business-software': 'productivity',
    'cloud-hosting': 'cloud',
    'career-digital-skills': 'career',
    'smartphones-apps': 'tech',
  };
  const tags = categorySlugs.map((s) => map[s]).filter(Boolean);
  if (site === 'nexilolabs' && !tags.includes('india')) tags.push('india');
  if (!tags.includes('developers')) tags.push('developers');
  return [...new Set(tags)].slice(0, 4);
}

function writeShareKit(rootDir, { title, excerpt, canonicalUrl, tags }) {
  const dir = path.join(rootDir, 'editorial', 'share-kits');
  mkdirSync(dir, { recursive: true });
  const slug = canonicalUrl.replace(/\/$/, '').split('/').pop();
  const filePath = path.join(dir, `${slug}.md`);
  if (existsSync(filePath)) return;

  const hashtags = tags.map((t) => `#${t}`).join(' ');
  const content = `# Share Kit — ${title}

**Canonical URL:** ${canonicalUrl}

## LinkedIn Post
${title}

${excerpt}

Full breakdown, benchmark tables & setup checklist:
${canonicalUrl}

${hashtags}

---

## X / Twitter Post
${title}

${excerpt.slice(0, 140)}...

Full guide: ${canonicalUrl} ${hashtags}

---

## Hashnode / Community Cross-Post Note
Copy from Dev.to or import URL via \`${canonicalUrl}\` and set **Canonical / Original Article URL** to \`${canonicalUrl}\`.
`;
  writeFileSync(filePath, content, 'utf8');
}

function collectEligibleArticles(rootDir, today) {
  const candidates = [];

  // 1. ToolValueLab live articles with publishDate < today (at least 24h after publishing)
  const tvlDir = path.join(rootDir, 'editorial');
  if (existsSync(tvlDir)) {
    for (const f of readdirSync(tvlDir).filter((x) => x.endsWith('.json') && !x.includes('schedule') && !x.includes('syndication'))) {
      const data = JSON.parse(readFileSync(path.join(tvlDir, f), 'utf8'));
      if (!data.slug || !data.html || !data.publishDate || data.publishDate >= today) continue;
      candidates.push({
        site: 'toolvaluelab',
        siteName: 'ToolValueLab',
        slug: data.slug,
        title: data.title,
        excerpt: data.excerpt || data.seo?.description || '',
        html: data.html,
        publishDate: data.publishDate,
        canonicalUrl: `https://toolvaluelab.com/${data.slug}/`,
        tags: buildTags('toolvaluelab', data.categorySlugs),
      });
    }
  }

  // 2. NexiloLabs published_live articles with publishDate < today
  const nexDir = path.join(rootDir, 'editorial', 'nexilolabs');
  if (existsSync(nexDir)) {
    for (const f of readdirSync(nexDir).filter((x) => x.endsWith('.json') && !x.includes('schedule'))) {
      const data = JSON.parse(readFileSync(path.join(nexDir, f), 'utf8'));
      if (data.status !== 'published_live' || !data.slug || !data.html || !data.publishDate || data.publishDate >= today) continue;
      candidates.push({
        site: 'nexilolabs',
        siteName: 'Nexilo Labs',
        slug: data.slug,
        title: data.title,
        excerpt: data.excerpt || '',
        html: data.html,
        publishDate: data.publishDate,
        canonicalUrl: `https://nexilolabs.com/${data.slug}/`,
        tags: buildTags('nexilolabs', data.categorySlugs),
      });
    }
  }

  return candidates.sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}

export async function runSyndication({
  rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  today = getTodayIst(),
  dryRun = false,
  maxPerSite = 1,
} = {}) {
  loadEnvLocal(rootDir);
  const apiKey = process.env.DEVTO_API_KEY;
  const statePath = path.join(rootDir, 'editorial', 'syndication-state.json');
  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : { devto: {} };
  if (!state.devto) state.devto = {};

  const candidates = collectEligibleArticles(rootDir, today);
  const postedCounts = { toolvaluelab: 0, nexilolabs: 0 };

  for (const item of candidates) {
    if (!dryRun) writeShareKit(rootDir, item);
    if (state.devto[item.canonicalUrl]) continue;
    if (postedCounts[item.site] >= maxPerSite) continue;

    if (dryRun) {
      console.log(`[Syndication DRY-RUN] Would syndicate ${item.canonicalUrl} to Dev.to (tags: ${item.tags.join(',')})`);
      postedCounts[item.site]++;
      continue;
    }

    if (!apiKey) {
      console.log('[Syndication] DEVTO_API_KEY unset; skipping Dev.to post (Share-Kit generated).');
      continue;
    }

    try {
      const check = await ipv4Request(item.canonicalUrl);
      if (check.status !== 200) {
        console.warn(`[Syndication Skip] ${item.canonicalUrl} returned HTTP ${check.status}`);
        continue;
      }

      const bodyMarkdown = `${htmlToMarkdown(item.html)}\n\n---\n\n*Originally published on [${item.siteName}](${item.canonicalUrl}).*`;
      const payload = JSON.stringify({
        article: {
          title: item.title,
          published: true,
          body_markdown: bodyMarkdown,
          canonical_url: item.canonicalUrl,
          description: item.excerpt.slice(0, 155),
          tags: item.tags,
        },
      });

      const res = await ipv4Request('https://dev.to/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-key': apiKey },
        body: payload,
      });

      if (res.status === 200 || res.status === 201) {
        const parsed = JSON.parse(res.body);
        state.devto[item.canonicalUrl] = {
          id: parsed.id,
          url: parsed.url,
          syndicatedAt: new Date().toISOString(),
        };
        postedCounts[item.site]++;
        console.log(`[Syndication Dev.to] Published -> ${parsed.url} (canonical: ${item.canonicalUrl})`);
        await new Promise((r) => setTimeout(r, 5000));
      } else {
        console.warn(`[Syndication Dev.to Warning] HTTP ${res.status}: ${res.body.slice(0, 200)}`);
      }
    } catch (err) {
      console.warn(`[Syndication Error on ${item.slug}]`, err.message);
    }
  }

  if (!dryRun) {
    writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n', 'utf8');
  }
  return state;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runSyndication({ dryRun: process.argv.includes('--dry-run') }).catch(console.error);
}
