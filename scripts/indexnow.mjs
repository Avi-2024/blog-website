import { existsSync, readdirSync, readFileSync } from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function resolveIndexNowKey(rootDir) {
  if (process.env.INDEXNOW_KEY) return process.env.INDEXNOW_KEY.trim();
  const publicDir = path.join(rootDir, 'public');
  if (!existsSync(publicDir)) return null;
  const match = readdirSync(publicDir).find((f) => /^[a-f0-9]{32}\.txt$/i.test(f));
  return match ? readFileSync(path.join(publicDir, match), 'utf8').trim() : null;
}

function postJson(urlStr, payloadObj) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const body = JSON.stringify(payloadObj);
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: 'POST',
        family: 4,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': Buffer.byteLength(body),
          'User-Agent': 'ToolValueLab-IndexNow/1.0',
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
    req.on('timeout', () => req.destroy(new Error(`IndexNow timeout for ${urlStr}`)));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

export async function pingIndexNow(
  urls,
  {
    host = 'toolvaluelab.com',
    rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
    dryRun = false,
  } = {}
) {
  const urlList = [...new Set((urls || []).filter(Boolean))];
  if (!urlList.length) return { skipped: true };

  const key = resolveIndexNowKey(rootDir);
  if (!key) {
    console.warn('[IndexNow Warning] No 32-hex key .txt found in public/; skipping.');
    return { skipped: true };
  }

  const keyLocation = `https://${host}/${key}.txt`;
  if (dryRun) {
    console.log(`[IndexNow DRY-RUN] Would submit ${urlList.length} URL(s) with keyLocation=${keyLocation}`);
    return { dryRun: true, count: urlList.length };
  }

  try {
    const res = await postJson('https://api.indexnow.org/indexnow', {
      host,
      key,
      keyLocation,
      urlList,
    });
    console.log(`[IndexNow] Submitted ${urlList.length} URL(s) -> HTTP ${res.status}${res.body ? ` (${res.body.slice(0, 120)})` : ''}`);
    return { status: res.status, count: urlList.length };
  } catch (err) {
    console.warn('[IndexNow Warning]', err.message);
    return { error: err.message };
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dryRun = process.argv.includes('--dry-run');
  const edDir = path.join(rootDir, 'editorial');
  const urls = ['https://toolvaluelab.com/'];
  if (existsSync(edDir)) {
    for (const f of readdirSync(edDir).filter((x) => x.endsWith('.json') && !x.includes('schedule') && !x.includes('syndication'))) {
      const d = JSON.parse(readFileSync(path.join(edDir, f), 'utf8'));
      if (d.slug) urls.push(`https://toolvaluelab.com/${d.slug}/`);
    }
  }
  pingIndexNow(urls, { rootDir, dryRun }).catch(console.error);
}
