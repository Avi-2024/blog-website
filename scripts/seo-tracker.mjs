import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const CREDS_PATH = 'C:/Users/abis3/Downloads/gen-lang-client-0133457856-7352fb77f4c9.json';
const LOG_PATH = path.join(process.cwd(), 'editorial', 'seo-tracking-log.md');

const SITES = [
  { name: 'toolvaluelab.com', gsc: 'sc-domain:toolvaluelab.com', url: 'https://toolvaluelab.com' },
  { name: 'images.toolvaluelab.com', gsc: 'https://images.toolvaluelab.com/', url: 'https://images.toolvaluelab.com' },
  { name: 'nexilolabs.com', gsc: 'https://nexilolabs.com/', url: 'https://nexilolabs.com' },
  { name: 'jobs.nexilolabs.com', gsc: 'https://jobs.nexilolabs.com/', url: 'https://jobs.nexilolabs.com' },
];

async function getAccessToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS_PATH, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: creds.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: creds.token_uri,
    exp: now + 3600,
    iat: now,
  })}`;
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(creds.private_key, 'base64url');
  const res = await fetch(creds.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${sig}`,
  });
  const data = await res.json();
  return data.access_token;
}

async function queryGsc(token, siteUrl, startDate, endDate, dataState = 'all') {
  const res = await fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ startDate, endDate, dataState }),
    }
  );
  if (!res.ok) return { clicks: 0, impressions: 0, ctr: 0, position: 0, error: `HTTP ${res.status}` };
  const json = await res.json();
  const row = json.rows?.[0];
  return row
    ? {
        clicks: row.clicks || 0,
        impressions: row.impressions || 0,
        ctr: Number(((row.ctr || 0) * 100).toFixed(2)),
        position: Number((row.position || 0).toFixed(1)),
      }
    : { clicks: 0, impressions: 0, ctr: 0, position: 0 };
}

async function checkSiteHealth(baseUrl) {
  const [homeRes, adsRes, smRes] = await Promise.all([
    fetch(`${baseUrl}/`).catch(() => null),
    fetch(`${baseUrl}/ads.txt`).catch(() => null),
    fetch(`${baseUrl}/sitemap.xml`).catch(() => null),
  ]);
  const adsTxt = adsRes ? await adsRes.text() : '';
  const smXml = smRes ? await smRes.text() : '';
  const smUrls = (smXml.match(/<loc>/gi) || []).length;
  return {
    homeStatus: homeRes?.status || 0,
    adsOk: adsRes?.status === 200 && adsTxt.includes('pub-7565150478866122'),
    sitemapUrls: smUrls,
  };
}

const today = new Date().toISOString().slice(0, 10);
const d28 = new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10);
const d2 = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);

const token = await getAccessToken();
const rows = [];

for (const s of SITES) {
  const [m28, m48, health] = await Promise.all([
    queryGsc(token, s.gsc, d28, today, 'all'),
    queryGsc(token, s.gsc, d2, today, 'all'),
    checkSiteHealth(s.url),
  ]);
  rows.push({
    site: s.name,
    http: health.homeStatus,
    adsTxt: health.adsOk ? 'OK' : 'FAIL',
    sitemap: health.sitemapUrls,
    imp28d: m28.impressions,
    clicks28d: m28.clicks,
    pos28d: m28.position,
    imp48h: m48.impressions,
    clicks48h: m48.clicks,
    pos48h: m48.position,
  });
}

console.log(`\n=== 4-SITE LIVE SEO & IMPRESSION TRACKER (${today}) ===`);
console.table(rows);

// Append dated snapshot to editorial/seo-tracking-log.md
if (!fs.existsSync(LOG_PATH)) {
  fs.writeFileSync(
    LOG_PATH,
    '# 4-Site Live SEO & Impression Tracking Log\n\nRun `node scripts/seo-tracker.mjs` anytime to append a fresh verified snapshot.\n\n| Date | Site | HTTP | ads.txt | Sitemap URLs | 28d Imp | 28d Clicks | 28d Pos | 48h Imp | 48h Clicks | 48h Pos |\n|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|\n',
    'utf8'
  );
}
const mdLines = rows
  .map(
    (r) =>
      `| ${today} | ${r.site} | ${r.http} | ${r.adsTxt} | ${r.sitemap} | ${r.imp28d} | ${r.clicks28d} | ${r.pos28d} | ${r.imp48h} | ${r.clicks48h} | ${r.pos48h} |`
  )
  .join('\n');
fs.appendFileSync(LOG_PATH, mdLines + '\n', 'utf8');
console.log(`Saved snapshot -> ${LOG_PATH}`);
