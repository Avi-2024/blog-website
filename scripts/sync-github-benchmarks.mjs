import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlToMarkdown } from './syndicate-articles.mjs';

function runGit(cwd, args) {
  const res = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return { ok: res.status === 0, stdout: (res.stdout || '').trim(), stderr: (res.stderr || '').trim() };
}

function collectPublishedGuides(rootDir) {
  const tvl = [];
  const nexilo = [];

  const tvlDir = path.join(rootDir, 'editorial');
  if (existsSync(tvlDir)) {
    for (const f of readdirSync(tvlDir).filter((x) => x.endsWith('.json') && !x.includes('schedule') && !x.includes('syndication'))) {
      const d = JSON.parse(readFileSync(path.join(tvlDir, f), 'utf8'));
      if (!d.slug || !d.title) continue;
      tvl.push({
        title: d.title,
        slug: d.slug,
        publishDate: d.publishDate || '2026-11-24',
        excerpt: d.excerpt || d.seo?.description || '',
        html: d.html || '',
        url: `https://toolvaluelab.com/${d.slug}/`,
      });
    }
  }

  const nexDir = path.join(rootDir, 'editorial', 'nexilolabs');
  if (existsSync(nexDir)) {
    for (const f of readdirSync(nexDir).filter((x) => x.endsWith('.json') && !x.includes('schedule'))) {
      const d = JSON.parse(readFileSync(path.join(nexDir, f), 'utf8'));
      if (d.status !== 'published_live' || !d.slug || !d.title) continue;
      nexilo.push({
        title: d.title,
        slug: d.slug,
        publishDate: d.publishDate || '2026-11-24',
        excerpt: d.excerpt || '',
        html: d.html || '',
        url: `https://nexilolabs.com/${d.slug}/`,
      });
    }
  }

  tvl.sort((a, b) => b.publishDate.localeCompare(a.publishDate));
  nexilo.sort((a, b) => b.publishDate.localeCompare(a.publishDate));
  return { tvl, nexilo };
}

export function syncGithubBenchmarks({
  rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'),
  repoDir = path.resolve(rootDir, '..', 'ai-saas-benchmarks-2026'),
  dryRun = false,
} = {}) {
  if (!existsSync(repoDir)) {
    console.log(`[GitHub Benchmarks] Repo directory not found at ${repoDir}; skipping.`);
    return { skipped: true };
  }

  const { tvl, nexilo } = collectPublishedGuides(rootDir);
  if (dryRun) {
    console.log(`[GitHub Benchmarks DRY-RUN] Would sync ${tvl.length} ToolValueLab + ${nexilo.length} NexiloLabs guides -> ${repoDir}`);
    return { dryRun: true, tvl: tvl.length, nexilo: nexilo.length };
  }

  const guidesDir = path.join(repoDir, 'guides');
  mkdirSync(guidesDir, { recursive: true });

  for (const item of [...tvl, ...nexilo]) {
    const md = `# ${item.title}

> ${item.excerpt}

**Full Interactive Guide & Benchmarks:** [${item.url}](${item.url})

---

${htmlToMarkdown(item.html).slice(0, 1400)}

---

Read the complete up-to-date benchmark and FAQ on **[${item.url}](${item.url})**.
`;
    writeFileSync(path.join(guidesDir, `${item.slug}.md`), md, 'utf8');
  }

  const tvlRows = tvl
    .map((x) => `| ${x.publishDate} | [${x.title.replace(/\|/g, '-')}](${x.url}) | [Summary](guides/${x.slug}.md) |`)
    .join('\n');
  const nexRows = nexilo
    .map((x) => `| ${x.publishDate} | [${x.title.replace(/\|/g, '-')}](${x.url}) | [Summary](guides/${x.slug}.md) |`)
    .join('\n');

  const readme = `# AI & SaaS Engineering Benchmarks (2026)

Curated cost breakdowns, cloud egress/vector TCO models, Indian AI compliance checklists, and browser-local developer utilities from **[ToolValueLab](https://toolvaluelab.com/)**, **[ToolValueLab Images](https://images.toolvaluelab.com/)**, and **[Nexilo Labs](https://nexilolabs.com/)**.

## Free Browser-Local Utilities (Zero Server Uploads)
- [Compress Image to Exact KB (20KB / 50KB / 100KB)](https://images.toolvaluelab.com/compress-image/)
- [Passport Photo Resizer (3.5x4.5cm, 2x2in)](https://images.toolvaluelab.com/passport-photo-resizer/)
- [Signature Resizer (140x60px, 280x80px)](https://images.toolvaluelab.com/signature-resizer/)
- [Strip EXIF GPS Metadata](https://images.toolvaluelab.com/remove-exif/)

---

## ToolValueLab — SaaS, AI & Cloud Cost Benchmarks (${tvl.length} Guides)
| Date | Full Benchmark | Summary |
|---|---|---|
${tvlRows}

---

## Nexilo Labs — India AI, Cloud & Portal Compliance Guides (${nexilo.length} Guides)
| Date | Full Guide | Summary |
|---|---|---|
${nexRows}
`;

  writeFileSync(path.join(repoDir, 'README.md'), readme, 'utf8');

  runGit(repoDir, ['add', 'README.md', 'guides/']);
  const status = runGit(repoDir, ['status', '--short']);
  if (!status.stdout) {
    console.log('[GitHub Benchmarks] Already up to date.');
    return { unchanged: true };
  }

  const commit = runGit(repoDir, ['commit', '-m', `docs: sync ${tvl.length + nexilo.length} live benchmark guides`]);
  if (commit.ok) {
    const push = runGit(repoDir, ['push', 'origin', 'main']);
    console.log(`[GitHub Benchmarks] Pushed ${tvl.length + nexilo.length} guides -> ${push.ok ? 'OK' : push.stderr}`);
    return { pushed: push.ok, count: tvl.length + nexilo.length };
  }
  return { ok: false };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  syncGithubBenchmarks({ dryRun: process.argv.includes('--dry-run') });
}
