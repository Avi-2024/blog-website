import fs from 'node:fs';
import https from 'node:https';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPORT_PATH = process.env.KEYWORD_REPORT_PATH || path.join(ROOT_DIR, 'reports', 'daily-keyword-trends-latest.md');

function fetchUrl(url, method = 'GET', headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      const u = new URL(url);
      const req = https.request({
        hostname: u.hostname,
        path: u.pathname + u.search,
        method,
        family: 4,
        headers: { 'User-Agent': 'Mozilla/5.0', ...headers },
        timeout: 15000,
      }, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve({ status: res.statusCode, raw: data }));
      });
      req.on('error', (err) => {
        if (n < 3) setTimeout(() => attempt(n + 1), 800 * n);
        else reject(err);
      });
      req.on('timeout', () => req.destroy(new Error(`Request timed out: ${u.hostname}`)));
      if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
      req.end();
    };
    attempt(1);
  });
}

async function getAccessToken() {
  const credentialsPath = process.env.GSC_SERVICE_ACCOUNT_FILE;
  if (!credentialsPath) throw new Error('GSC_SERVICE_ACCOUNT_FILE is required');
  const creds = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(JSON.stringify({
    iss: creds.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: creds.token_uri,
    exp: now + 3600,
    iat: now,
  })).toString('base64url');
  const unsigned = `${header}.${claim}`;
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(unsigned);
  const sig = sign.sign(creds.private_key).toString('base64url');
  const form = `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${sig}`;
  const res = await fetchUrl(creds.token_uri, 'POST', { 'Content-Type': 'application/x-www-form-urlencoded' }, form);
  if (res.status !== 200) throw new Error(`Google OAuth request failed with HTTP ${res.status}`);
  const token = JSON.parse(res.raw).access_token;
  if (!token) throw new Error('Google OAuth response did not include an access token');
  return token;
}

async function getGoogleTrends(geo) {
  const r = await fetchUrl(`https://trends.google.com/trending/rss?geo=${geo}`);
  if (r.status !== 200) return [];
  const items = [];
  for (const m of r.raw.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const block = m[1];
    const title = (block.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [, ''])[1].trim();
    const traffic = (block.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/) || [, ''])[1].trim();
    if (title) items.push({ title, traffic });
  }
  return items;
}

async function getSuggest(q, gl = 'us') {
  const r = await fetchUrl(
    `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=${gl}&q=${encodeURIComponent(q)}`
  );
  if (r.status !== 200) throw new Error(`Autocomplete request failed with HTTP ${r.status}`);
  try {
    return (JSON.parse(r.raw)[1] || []).slice(0, 5);
  } catch (error) {
    throw new Error(`Autocomplete response was invalid for ${q}: ${error.message}`);
  }
}

async function getGscRows(token, siteUrl, dimensions = ['query'], days = 28, rowLimit = 25) {
  const end = new Date().toISOString().slice(0, 10);
  const start = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const r = await fetchUrl(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    'POST',
    { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    { startDate: start, endDate: end, dimensions, rowLimit }
  );
  if (r.status !== 200) throw new Error(`Search Console request failed with HTTP ${r.status} for ${siteUrl}`);
  return JSON.parse(r.raw).rows || [];
}

async function main() {
  const token = await getAccessToken();
  const optionalTrends = (geo) => getGoogleTrends(geo).catch((error) => {
    console.warn(`Google Trends ${geo} unavailable: ${error.message}`);
    return [];
  });
  const [trendsUs, trendsIn, tvlQueries, tvlPages, nexiloQueries] = await Promise.all([
    optionalTrends('US'),
    optionalTrends('IN'),
    getGscRows(token, 'sc-domain:toolvaluelab.com', ['query'], 28, 500),
    getGscRows(token, 'sc-domain:toolvaluelab.com', ['page'], 28, 500),
    getGscRows(token, 'https://nexilolabs.com/', ['query'], 28, 500),
  ]);
  const byImpressions = (rows) => rows.sort((a, b) => b.impressions - a.impressions);
  const topTvlQueries = byImpressions(tvlQueries).slice(0, 15);
  const topNexiloQueries = byImpressions(nexiloQueries).slice(0, 10);
  const imagesPages = byImpressions(tvlPages.filter((r) => r.keys[0]?.includes('images.toolvaluelab.com')));
  const metrics = (row) => `clicks=${row.clicks} imp=${row.impressions} ctr=${(row.ctr * 100).toFixed(1)}% pos=${row.position.toFixed(1)}`;

  const techPattern = /\b(ai|openai|claude|gemini|chatgpt|google|microsoft|apple|nvidia|saas|software|app|code|coding|github|vercel|stripe|pdf|image|pan|ssc|upsc|exam|tech|cloud)\b/i;
  const usTech = trendsUs.filter((x) => techPattern.test(x.title));
  const inTech = trendsIn.filter((x) => techPattern.test(x.title));

  const seeds = [
    { q: 'ai workflow automation tools', gl: 'us' },
    { q: 'sendgrid alternatives', gl: 'us' },
    { q: 'auth0 alternatives', gl: 'us' },
    { q: 'signature resizer 140x60', gl: 'in' },
    { q: 'pan card photo size', gl: 'in' },
    { q: 'compress image to 20kb', gl: 'in' },
    { q: 'webp to png transparent', gl: 'us' },
    { q: 'passport photo resizer online', gl: 'us' },
  ];
  const suggests = [];
  for (const s of seeds) {
    const results = await getSuggest(s.q, s.gl).catch((error) => {
      console.warn(`Autocomplete unavailable for ${s.q}: ${error.message}`);
      return null;
    });
    suggests.push({ ...s, results });
  }

  const lines = [
    `# Daily Keyword & Trend Research (${new Date().toISOString().slice(0, 10)})`,
    '',
    '## 1. Google Trends US (Tech/AI/SaaS Matches & Top 10)',
    `- Tech/SaaS matches: ${usTech.length ? usTech.map((x) => `${x.title} (${x.traffic})`).join(', ') : 'None in current RSS batch'}`,
    `- Top 10 US Trends: ${trendsUs.slice(0, 10).map((x) => `${x.title} (${x.traffic})`).join(', ') || 'Unavailable'}`,
    '',
    '## 2. Google Trends IN (Tech/AI/Exam Matches & Top 10)',
    `- Tech/Exam matches: ${inTech.length ? inTech.map((x) => `${x.title} (${x.traffic})`).join(', ') : 'None in current RSS batch'}`,
    `- Top 10 IN Trends: ${trendsIn.slice(0, 10).map((x) => `${x.title} (${x.traffic})`).join(', ') || 'Unavailable'}`,
    '',
    '## 3. GSC 28d Top Queries (ToolValueLab + Images)',
    ...topTvlQueries.map((r) => `- ${metrics(r)} | ${r.keys[0]}`),
    '',
    '## 4. GSC 28d Top Pages (images.toolvaluelab.com)',
    ...(imagesPages.length ? imagesPages.map((r) => `- ${metrics(r)} | ${r.keys[0]}`) : ['- No page rows yet']),
    '',
    '## 5. GSC 28d Top Queries (NexiloLabs)',
    ...(topNexiloQueries.length ? topNexiloQueries.map((r) => `- ${metrics(r)} | ${r.keys[0]}`) : ['- No query rows yet']),
    '',
    '## 6. Google Autocomplete Long-Tail Checks',
    ...suggests.map((s) => `- [${s.gl.toUpperCase()} "${s.q}"]: ${s.results?.join(' | ') || (s.results ? 'none' : 'Unavailable')}`),
  ];

  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, lines.join('\n') + '\n', 'utf8');
  console.log(`Saved daily keyword & trend report -> ${REPORT_PATH}`);
  console.log(`US Trends: ${trendsUs.length} (tech: ${usTech.length}) | IN Trends: ${trendsIn.length} (tech: ${inTech.length}) | TVL GSC rows: ${tvlQueries.length} | Images pages: ${imagesPages.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
