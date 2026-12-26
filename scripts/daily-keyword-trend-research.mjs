import fs from 'node:fs';
import https from 'node:https';
import crypto from 'node:crypto';

const CREDS_PATH = 'C:/Users/abis3/Downloads/gen-lang-client-0133457856-7352fb77f4c9.json';
const REPORT_PATH = 'C:/Users/abis3/.gemini/antigravity/brain/dc4b86dc-acd0-4d70-a1ba-d3269093df13/scratch/daily-keyword-trends-latest.md';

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
      }, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve({ status: res.statusCode, raw: data }));
      });
      req.on('error', (err) => {
        if (n < 3) setTimeout(() => attempt(n + 1), 800 * n);
        else reject(err);
      });
      if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
      req.end();
    };
    attempt(1);
  });
}

async function getAccessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS_PATH, 'utf8'));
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
  return JSON.parse(res.raw).access_token;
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
  try {
    return (JSON.parse(r.raw)[1] || []).slice(0, 5);
  } catch {
    return [];
  }
}

async function getGscRows(token, siteUrl, dimensions = ['query'], days = 28, rowLimit = 200, dataState = 'all') {
  const end = new Date().toISOString().slice(0, 10);
  const start = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const r = await fetchUrl(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    'POST',
    { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    { startDate: start, endDate: end, dimensions, rowLimit, dataState }
  );
  const rows = JSON.parse(r.raw).rows || [];
  return rows.sort((a, b) => (b.impressions - a.impressions) || (b.clicks - a.clicks) || (a.position - b.position));
}

async function main() {
  const token = await getAccessToken();
  const [trendsUs, trendsIn, tvlFresh, tvlQueries, tvlPages, nexiloFresh, nexiloQueries, jobsFresh, jobsQueries] = await Promise.all([
    getGoogleTrends('US').catch(() => []),
    getGoogleTrends('IN').catch(() => []),
    getGscRows(token, 'sc-domain:toolvaluelab.com', ['query'], 2, 200, 'all').catch(() => []),
    getGscRows(token, 'sc-domain:toolvaluelab.com', ['query'], 28, 200, 'all').catch(() => []),
    getGscRows(token, 'sc-domain:toolvaluelab.com', ['page'], 28, 100, 'all').catch(() => []),
    getGscRows(token, 'https://nexilolabs.com/', ['query'], 2, 100, 'all').catch(() => []),
    getGscRows(token, 'https://nexilolabs.com/', ['query'], 28, 100, 'all').catch(() => []),
    getGscRows(token, 'https://jobs.nexilolabs.com/', ['query'], 2, 100, 'all').catch(() => []),
    getGscRows(token, 'https://jobs.nexilolabs.com/', ['query'], 28, 100, 'all').catch(() => []),
  ]);
  const imagesPages = tvlPages.filter((r) => r.keys[0]?.includes('images.toolvaluelab.com'));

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
    suggests.push({ ...s, results: await getSuggest(s.q, s.gl) });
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
    '## 3a. GSC Fresh 48h Queries (dataState=all — ToolValueLab + Images)',
    ...(tvlFresh.length ? tvlFresh.slice(0, 40).map((r) => `- imp=${r.impressions} clicks=${r.clicks} pos=${r.position.toFixed(1)} | ${r.keys[0]}`) : ['- No fresh query rows yet']),
    '',
    '## 3b. GSC 28d Top Queries (Sorted by Impressions DESC — ToolValueLab + Images)',
    ...tvlQueries.slice(0, 40).map((r) => `- imp=${r.impressions} clicks=${r.clicks} pos=${r.position.toFixed(1)} | ${r.keys[0]}`),
    '',
    '## 4. GSC 28d Top Pages (images.toolvaluelab.com)',
    ...(imagesPages.length ? imagesPages.map((r) => `- clicks=${r.clicks} imp=${r.impressions} pos=${r.position.toFixed(1)} | ${r.keys[0]}`) : ['- No page rows yet']),
    '',
    '## 5. GSC Fresh 48h & 28d Top Queries (NexiloLabs)',
    ...(nexiloFresh.length ? nexiloFresh.slice(0, 15).map((r) => `- [48h] imp=${r.impressions} pos=${r.position.toFixed(1)} | ${r.keys[0]}`) : ['- [48h] No fresh query rows yet']),
    ...(nexiloQueries.length ? nexiloQueries.slice(0, 15).map((r) => `- [28d] imp=${r.impressions} pos=${r.position.toFixed(1)} | ${r.keys[0]}`) : ['- [28d] No query rows yet']),
    '',
    '## 5b. GSC Fresh 48h & 28d Top Queries (jobs.nexilolabs.com)',
    ...(jobsFresh.length ? jobsFresh.slice(0, 15).map((r) => `- [48h] imp=${r.impressions} pos=${r.position.toFixed(1)} | ${r.keys[0]}`) : ['- [48h] No fresh query rows yet']),
    ...(jobsQueries.length ? jobsQueries.slice(0, 15).map((r) => `- [28d] imp=${r.impressions} pos=${r.position.toFixed(1)} | ${r.keys[0]}`) : ['- [28d] No query rows yet (new property)']),
    '',
    '## 6. Google Autocomplete Long-Tail Checks',
    ...suggests.map((s) => `- [${s.gl.toUpperCase()} "${s.q}"]: ${s.results.join(' | ') || 'none'}`),
  ];

  fs.writeFileSync(REPORT_PATH, lines.join('\n') + '\n', 'utf8');
  console.log(`Saved daily keyword & trend report -> ${REPORT_PATH}`);
  console.log(`US Trends: ${trendsUs.length} (tech: ${usTech.length}) | IN Trends: ${trendsIn.length} (tech: ${inTech.length}) | TVL GSC rows: ${tvlQueries.length} | Images pages: ${imagesPages.length}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
