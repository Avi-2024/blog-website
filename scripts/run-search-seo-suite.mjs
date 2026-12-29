import fs from 'node:fs';
import crypto from 'node:crypto';

const CREDS_PATH = 'C:/Users/abis3/Downloads/gen-lang-client-0133457856-7352fb77f4c9.json';

async function getToken() {
  const creds = JSON.parse(fs.readFileSync(CREDS_PATH, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: creds.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: creds.token_uri,
    exp: now + 3600,
    iat: now,
  })}`;
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(creds.private_key, 'base64url');
  const r = await fetch(creds.token_uri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${sig}`,
  });
  return (await r.json()).access_token;
}

async function gscQuery(token, site, body) {
  const r = await fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );
  if (!r.ok) return { rows: [], error: r.status };
  return r.json();
}

const token = await getToken();

// 1. gsc-setup-check & gsc-property-resolution
const sitesList = await (await fetch('https://searchconsole.googleapis.com/webmasters/v3/sites', {
  headers: { Authorization: `Bearer ${token}` },
})).json();
console.log('\n[1] gsc-setup-check & gsc-property-resolution:');
for (const s of sitesList.siteEntry || []) {
  console.log(`  - ${s.siteUrl} (${s.permissionLevel})`);
}

const primary = 'sc-domain:toolvaluelab.com';
const today = new Date().toISOString().slice(0, 10);
const d14 = new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10);
const d28 = new Date(Date.now() - 28 * 86400000).toISOString().slice(0, 10);
const d56 = new Date(Date.now() - 56 * 86400000).toISOString().slice(0, 10);

// 2. settled-window-and-deltas (probe latest final date)
const byDateFinal = await gscQuery(token, primary, { startDate: d14, endDate: today, dimensions: ['date'], dataState: 'final' });
const latestSettled = (byDateFinal.rows || []).map(r => r.keys[0]).sort().pop() || d28;
const settleStart = new Date(new Date(latestSettled).getTime() - 27 * 86400000).toISOString().slice(0, 10);
const prevEnd = new Date(new Date(settleStart).getTime() - 86400000).toISOString().slice(0, 10);
const prevStart = new Date(new Date(prevEnd).getTime() - 27 * 86400000).toISOString().slice(0, 10);

const curTot = (await gscQuery(token, primary, { startDate: settleStart, endDate: latestSettled, dataState: 'final' })).rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
const prevTot = (await gscQuery(token, primary, { startDate: prevStart, endDate: prevEnd, dataState: 'final' })).rows?.[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
console.log(`\n[2] settled-window-and-deltas (${primary}):`);
console.log(`  Latest settled date: ${latestSettled}`);
console.log(`  Current 28d (${settleStart} -> ${latestSettled}): clicks=${curTot.clicks}, imp=${curTot.impressions}, ctr=${(curTot.ctr * 100).toFixed(2)}%, pos=${curTot.position.toFixed(1)}`);
console.log(`  Prior   28d (${prevStart} -> ${prevEnd}): clicks=${prevTot.clicks}, imp=${prevTot.impressions}, ctr=${(prevTot.ctr * 100).toFixed(2)}%, pos=${prevTot.position.toFixed(1)}`);
console.log(`  Delta Imp: ${curTot.impressions - prevTot.impressions} | Delta Clicks: ${curTot.clicks - prevTot.clicks}`);

// 3. totals-vs-top-n-integrity (anonymized-query gap)
const qRows = (await gscQuery(token, primary, { startDate: settleStart, endDate: latestSettled, dimensions: ['query'], rowLimit: 1000, dataState: 'final' })).rows || [];
const sumQImp = qRows.reduce((a, r) => a + r.impressions, 0);
const sumQClicks = qRows.reduce((a, r) => a + r.clicks, 0);
console.log(`\n[3] totals-vs-top-n-integrity (${qRows.length} query rows):`);
console.log(`  Unsegmented site total: imp=${curTot.impressions}, clicks=${curTot.clicks}`);
console.log(`  Sum of visible query rows: imp=${sumQImp}, clicks=${sumQClicks}`);
console.log(`  Anonymized-query gap: imp=${curTot.impressions - sumQImp} (${curTot.impressions ? (((curTot.impressions - sumQImp) / curTot.impressions) * 100).toFixed(1) : 0}% hidden), clicks=${curTot.clicks - sumQClicks}`);

// 4. branded-vs-nonbranded-split
const brandRe = /toolvaluelab|valuelab|value\s*lab|toolwallet|smartvaluelab|nexilo/i;
let brandImp = 0, brandClicks = 0, nonImp = 0, nonClicks = 0;
for (const r of qRows) {
  if (brandRe.test(r.keys[0])) { brandImp += r.impressions; brandClicks += r.clicks; }
  else { nonImp += r.impressions; nonClicks += r.clicks; }
}
console.log('\n[4] branded-vs-nonbranded-split (visible queries):');
console.log(`  Branded/confusion: imp=${brandImp} (${sumQImp ? ((brandImp / sumQImp) * 100).toFixed(1) : 0}%), clicks=${brandClicks}`);
console.log(`  Non-branded SEO:   imp=${nonImp} (${sumQImp ? ((nonImp / sumQImp) * 100).toFixed(1) : 0}%), clicks=${nonClicks}`);

// 5. geo-and-device-seo-split
const [geo, dev] = await Promise.all([
  gscQuery(token, primary, { startDate: settleStart, endDate: latestSettled, dimensions: ['country'], rowLimit: 8, dataState: 'final' }),
  gscQuery(token, primary, { startDate: settleStart, endDate: latestSettled, dimensions: ['device'], dataState: 'final' }),
]);
console.log('\n[5] geo-and-device-seo-split:');
console.log('  Top Countries:', (geo.rows || []).map(r => `${r.keys[0].toUpperCase()}: ${r.impressions}i/${r.clicks}c/p${r.position.toFixed(1)}`).join(' | '));
console.log('  Devices:', (dev.rows || []).map(r => `${r.keys[0]}: ${r.impressions}i/${r.clicks}c/p${r.position.toFixed(1)}`).join(' | '));

// 6. striking-distance-and-ctr-bleed
const b1_3 = qRows.filter(r => r.position <= 3);
const b4_10 = qRows.filter(r => r.position > 3 && r.position <= 10);
const b11_20 = qRows.filter(r => r.position > 10 && r.position <= 20);
console.log('\n[6] striking-distance-and-ctr-bleed:');
console.log(`  Pos 1-3 (${b1_3.length} q):`, b1_3.slice(0, 5).map(r => `${r.keys[0]} (${r.impressions}i/p${r.position.toFixed(1)})`).join(' | '));
console.log(`  Pos 4-10 (${b4_10.length} q):`, b4_10.slice(0, 5).map(r => `${r.keys[0]} (${r.impressions}i/p${r.position.toFixed(1)})`).join(' | '));
console.log(`  Pos 11-20 (${b11_20.length} q):`, b11_20.slice(0, 5).map(r => `${r.keys[0]} (${r.impressions}i/p${r.position.toFixed(1)})`).join(' | '));

// 7. keyword-cannibalization-audit
const qpRows = (await gscQuery(token, primary, { startDate: settleStart, endDate: latestSettled, dimensions: ['query', 'page'], rowLimit: 1000, dataState: 'final' })).rows || [];
const byQ = new Map();
for (const r of qpRows) {
  const q = r.keys[0];
  const url = r.keys[1].replace(/\/$/, '').split('?')[0];
  if (!byQ.has(q)) byQ.set(q, new Set());
  byQ.get(q).add(url);
}
const cann = [...byQ.entries()].filter(([, set]) => set.size > 1);
console.log(`\n[7] keyword-cannibalization-audit: ${cann.length} competing queries`);
for (const [q, set] of cann.slice(0, 6)) console.log(`  "${q}" -> ${[...set].join(' vs ')}`);

// 8. query-intent-classification & AI fan-out
const intents = { Comparison: 0, ToolUtility: 0, PromptAI: 0, InfoOther: 0 };
for (const r of qRows) {
  const q = r.keys[0];
  if (/\bvs\b|alternative|compare|ranking/i.test(q)) intents.Comparison += r.impressions;
  else if (/resize|crop|compress|converter|140|60px|webp|png|jpg|svg|pdf|signature/i.test(q)) intents.ToolUtility += r.impressions;
  else if (q.length > 55 || /i've narrowed|give me your|how do i|what are the|site:/i.test(q)) intents.PromptAI += r.impressions;
  else intents.InfoOther += r.impressions;
}
console.log('\n[8] query-intent-classification (impressions):', JSON.stringify(intents));

// 9. page-type-url-segmentation
const pRows = (await gscQuery(token, primary, { startDate: settleStart, endDate: latestSettled, dimensions: ['page'], rowLimit: 1000, dataState: 'final' })).rows || [];
const segs = { BlogPosts: 0, ImagesSubdomain: 0, WebStories: 0, StaticLegal: 0 };
for (const r of pRows) {
  const u = r.keys[0];
  if (u.includes('images.toolvaluelab.com')) segs.ImagesSubdomain += r.impressions;
  else if (u.includes('/stories/')) segs.WebStories += r.impressions;
  else if (/\/(about|contact|privacy|terms|disclaimer|editorial|category)\b/.test(u) || u === 'https://toolvaluelab.com/') segs.StaticLegal += r.impressions;
  else segs.BlogPosts += r.impressions;
}
console.log('\n[9] page-type-url-segmentation (impressions across', pRows.length, 'pages):', JSON.stringify(segs));

// 10. sitemap-hygiene
const sm = await fetch('https://toolvaluelab.com/sitemap.xml');
const smXml = await sm.text();
console.log(`\n[10] sitemap-hygiene (toolvaluelab.com): HTTP ${sm.status} | URLs: ${(smXml.match(/<loc>/gi) || []).length}`);
