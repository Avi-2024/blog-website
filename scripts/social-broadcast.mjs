import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function loadEnvLocal(rootDir) {
  const envPath = path.join(rootDir, '.env.local');
  if (!existsSync(envPath)) return;
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function ipv4Request(urlStr, options = {}) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      const u = new URL(urlStr);
      let settled = false;
      const done = (fn, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(val);
      };
      const req = https.request(
        {
          hostname: u.hostname,
          path: u.pathname + u.search,
          method: options.method || 'GET',
          family: 4,
          headers: { 'User-Agent': 'ToolValueLabSocial/1.0', ...(options.headers || {}) },
        },
        (res) => {
          let data = '';
          res.on('data', (c) => (data += c));
          res.on('end', () => done(resolve, { status: res.statusCode, body: data }));
        }
      );
      const timer = setTimeout(() => req.destroy(new Error(`Request timeout: ${u.hostname}`)), 10000);
      req.on('error', (err) => {
        clearTimeout(timer);
        if (settled) return;
        settled = true;
        if (n < 2) setTimeout(() => attempt(n + 1), 600 * n);
        else reject(err);
      });
      if (options.body) req.write(options.body);
      req.end();
    };
    attempt(1);
  });
}

function deriveHashtags(data, fallback) {
  const raw = Array.isArray(data.tags) ? data.tags : Array.isArray(data.keywords) ? data.keywords : [];
  const cleaned = raw
    .map((t) => '#' + String(t).replace(/[^a-zA-Z0-9]/g, ''))
    .filter((t) => t.length > 2 && t.length <= 24);
  const merged = [...new Set([...cleaned, ...fallback])];
  return merged.slice(0, 4);
}

function collectLivePosts(rootDir) {
  const items = [];
  const tvlDir = path.join(rootDir, 'editorial');
  if (existsSync(tvlDir)) {
    for (const f of readdirSync(tvlDir).filter((x) => x.endsWith('.json') && !x.includes('schedule') && !x.includes('state'))) {
      const data = JSON.parse(readFileSync(path.join(tvlDir, f), 'utf8'));
      if (!data.slug || !data.title || !data.publishDate) continue;
      items.push({
        site: 'toolvaluelab',
        title: data.title,
        excerpt: data.excerpt || '',
        url: `https://toolvaluelab.com/${data.slug}/`,
        publishDate: data.publishDate,
        hashtags: deriveHashtags(data, ['#SaaS', '#AI', '#DevTools']),
      });
    }
  }
  const nexDir = path.join(rootDir, 'editorial', 'nexilolabs');
  if (existsSync(nexDir)) {
    for (const f of readdirSync(nexDir).filter((x) => x.endsWith('.json') && !x.includes('schedule'))) {
      const data = JSON.parse(readFileSync(path.join(nexDir, f), 'utf8'));
      if (data.status !== 'published_live' || !data.slug || !data.title || !data.publishDate) continue;
      items.push({
        site: 'nexilolabs',
        title: data.title,
        excerpt: data.excerpt || '',
        url: `https://nexilolabs.com/${data.slug}/`,
        publishDate: data.publishDate,
        hashtags: deriveHashtags(data, ['#AI', '#TechIndia', '#SaaS']),
      });
    }
  }
  return items.sort((a, b) => b.publishDate.localeCompare(a.publishDate));
}

function formatSocialText(item, maxLen = 280) {
  const tags = item.hashtags.join(' ');
  const hook = item.excerpt ? `\n${item.excerpt.split(/[.!?]/)[0].trim()}.` : '';
  const suffix = `\n\n${item.url}\n${tags}`;
  const budget = Math.max(40, maxLen - suffix.length);
  let head = item.title;
  if (hook && head.length + hook.length <= budget) {
    head = `${head}${hook}`;
  } else if (head.length > budget) {
    head = head.slice(0, budget - 1).trim() + '…';
  }
  return `${head}${suffix}`;
}

async function postTelegram(item, token, chatId) {
  const text = `<b>${item.title.replace(/[<>&]/g, '')}</b>\n\n${(item.excerpt || '').slice(0, 180)}\n\n👉 ${item.url}\n${item.hashtags.join(' ')}`;
  const res = await ipv4Request(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: false }),
  });
  if (res.status !== 200) {
    console.warn(`[Social telegram HTTP ${res.status}]`, res.body);
  }
  return res.status === 200;
}

async function createBlueskySession(handle, appPassword) {
  const res = await ipv4Request('https://bsky.social/xrpc/com.atproto.server.createSession', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: handle, password: appPassword }),
  });
  if (res.status !== 200) throw new Error(`Bluesky login HTTP ${res.status}`);
  return JSON.parse(res.body);
}

async function postBluesky(item, session) {
  const text = formatSocialText(item, 295);
  const urlStart = Buffer.byteLength(text.slice(0, text.indexOf(item.url)), 'utf8');
  const urlEnd = urlStart + Buffer.byteLength(item.url, 'utf8');
  const record = {
    $type: 'app.bsky.feed.post',
    text,
    createdAt: new Date().toISOString(),
    facets: [
      {
        index: { byteStart: urlStart, byteEnd: urlEnd },
        features: [{ $type: 'app.bsky.richtext.facet#link', uri: item.url }],
      },
    ],
    embed: {
      $type: 'app.bsky.embed.external',
      external: {
        uri: item.url,
        title: item.title.slice(0, 120),
        description: (item.excerpt || item.title).slice(0, 200),
      },
    },
  };
  const res = await ipv4Request('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessJwt}` },
    body: JSON.stringify({ repo: session.did, collection: 'app.bsky.feed.post', record }),
  });
  return res.status === 200;
}

async function postMastodon(item, instanceUrl, accessToken) {
  const base = instanceUrl.replace(/\/$/, '');
  const status = formatSocialText(item, 480);
  const res = await ipv4Request(`${base}/api/v1/statuses`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ status, visibility: 'public' }),
  });
  return res.status === 200 || res.status === 201;
}

export async function runSocialBroadcast({
  rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  dryRun = false,
  maxPerSite = 1,
} = {}) {
  loadEnvLocal(rootDir);
  const statePath = path.join(rootDir, 'editorial', 'syndication-state.json');
  const state = existsSync(statePath) ? JSON.parse(readFileSync(statePath, 'utf8')) : {};
  state.telegram ||= {};
  state.bluesky ||= {};
  state.mastodon ||= {};

  const tgToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const tgChat = process.env.TELEGRAM_CHANNEL_ID?.trim();
  const bskyHandle = process.env.BLUESKY_HANDLE?.trim();
  const bskyPass = process.env.BLUESKY_APP_PASSWORD?.trim();
  const mastoToken = process.env.MASTODON_ACCESS_TOKEN?.trim();
  const mastoInstance = process.env.MASTODON_INSTANCE?.trim() || 'https://mastodon.social';

  if (!tgToken || !tgChat) console.log('[Social] TELEGRAM_BOT_TOKEN / TELEGRAM_CHANNEL_ID unset; skipping Telegram.');
  if (!bskyHandle || !bskyPass) console.log('[Social] BLUESKY_HANDLE / BLUESKY_APP_PASSWORD unset; skipping Bluesky.');
  if (!mastoToken) console.log('[Social] MASTODON_ACCESS_TOKEN unset; skipping Mastodon.');

  const posts = collectLivePosts(rootDir);
  let bskySession = null;
  if (!dryRun && bskyHandle && bskyPass) {
    try {
      bskySession = await createBlueskySession(bskyHandle, bskyPass);
    } catch (e) {
      console.warn('[Social Bluesky Error]', e.message);
    }
  }

  for (const channel of ['telegram', 'bluesky', 'mastodon']) {
    const counts = { toolvaluelab: 0, nexilolabs: 0 };
    const attempts = { toolvaluelab: 0, nexilolabs: 0 };
    for (const item of posts) {
      if (state[channel][item.url] || counts[item.site] >= maxPerSite || attempts[item.site] >= 2) continue;
      if (channel === 'telegram' && (!tgToken || !tgChat)) break;
      if (channel === 'bluesky' && (!bskyHandle || !bskyPass)) break;
      if (channel === 'mastodon' && !mastoToken) break;
      attempts[item.site]++;

      if (dryRun) {
        console.log(`[Social DRY-RUN] Would post ${item.url} -> ${channel}`);
        counts[item.site]++;
        continue;
      }

      try {
        const liveCheck = await ipv4Request(item.url);
        if (liveCheck.status !== 200) continue;
        let ok = false;
        if (channel === 'telegram') ok = await postTelegram(item, tgToken, tgChat);
        if (channel === 'bluesky' && bskySession) ok = await postBluesky(item, bskySession);
        if (channel === 'mastodon') ok = await postMastodon(item, mastoInstance, mastoToken);
        if (ok) {
          state[channel][item.url] = new Date().toISOString();
          counts[item.site]++;
          console.log(`[Social ${channel}] Posted -> ${item.url}`);
        }
      } catch (e) {
        console.warn(`[Social ${channel} Error]`, e.message);
        if (channel === 'telegram') break;
      }
    }
  }

  if (!dryRun) {
    writeFileSync(statePath, JSON.stringify(state, null, 2) + '\n', 'utf8');
  }
}
