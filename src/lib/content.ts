import 'server-only';import {cache} from 'react';import fs from 'node:fs';import path from 'node:path';import {query} from './cms/db';import {publishDue} from './cms/posts';import type {Document,PostRow,User} from './cms/model';import {SITE_URL,normalizedSegment} from './site';
export type WPRendered={rendered:string};export type WPSEO={title?:string;description?:string;canonical?:string;robots?:string[];ogTitle?:string;ogDescription?:string;ogImage?:string;twitterTitle?:string;twitterDescription?:string;twitterImage?:string};type Embedded={'media'?:Array<{source_url:string;alt_text?:string}>;author?:Array<{id:number;name:string;slug:string;link:string}>;'terms'?:Array<Array<{id:number;name:string;slug:string;link:string}>>};
export type WPPost={id:number;status?:string;slug:string;link:string;date:string;date_gmt:string;modified:string;modified_gmt:string;title:WPRendered;excerpt:WPRendered;content:WPRendered;author:number;featured_media:number;categories:number[];tags:number[];nexilo_seo?:WPSEO;_embedded?:Embedded};export type WPPage={id:number;slug:string;link:string;title:WPRendered;content:WPRendered;date:string;modified:string;modified_gmt?:string;nexilo_seo?:WPSEO};export type WPCategory={id:number;count:number;slug:string;name:string;link:string;nexilo_seo?:WPSEO};export type WPUser={id:number;name:string;slug:string;link:string;description?:string};
const FALLBACK_TERMS=[{id:1,kind:'category',slug:'ai-tools',name:'AI Tools'},{id:2,kind:'category',slug:'software-reviews',name:'Software Reviews'},{id:3,kind:'category',slug:'business-software',name:'Business Software'},{id:4,kind:'category',slug:'cloud-hosting',name:'Cloud & Hosting'}];
const loadEditorialFallback=cache(():WPPost[]=>{
  const dir=path.join(process.cwd(),'editorial');
  if(!fs.existsSync(dir))return [];
  const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')&&!f.includes('history')&&!f.includes('schedule')&&!f.includes('syndication-state'));
  const items:WPPost[]=[];
  files.forEach((f,idx)=>{
    try{
      const d=JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));
      const slug=d.slug||f.replace(/\.json$/,'');
      const dateStr=(d.publishDate||'2026-12-01')+'T09:00:00';
      const cats=(d.categorySlugs||['software-reviews']).map((s:string)=>FALLBACK_TERMS.find(t=>t.slug===s)).filter(Boolean) as typeof FALLBACK_TERMS;
      items.push({id:100000+idx,status:'publish',slug,link:`${SITE_URL}/${slug}/`,date:dateStr,date_gmt:dateStr,modified:dateStr,modified_gmt:dateStr,title:{rendered:d.title||slug},excerpt:{rendered:d.excerpt||''},content:{rendered:d.html||''},author:1,featured_media:0,categories:cats.map(c=>c.id),tags:[],nexilo_seo:d.seo,_embedded:{author:[{id:1,name:'ToolValueLab',slug:'toolvaluelab',link:`${SITE_URL}/author/toolvaluelab/`}],media:d.imageFile?[{source_url:`/${d.imageFile}`,alt_text:d.imageAlt||d.title}]:[],terms:[cats.map(c=>({id:c.id,name:c.name,slug:c.slug,link:`${SITE_URL}/category/${c.slug}/`}))]}});
    }catch{}
  });
  return items.sort((a,b)=>b.date.localeCompare(a.date));
});
const records=cache(async()=>{try{await publishDue();return (await query<PostRow>("SELECT id,kind,author_id,published_at,created_at,modified_at,public_modified_at,published_document FROM cms_posts WHERE status='published' ORDER BY published_at DESC,id DESC")).rows;}catch{return null;}});
export const getUsers=cache(async():Promise<WPUser[]>=>{try{return (await query<User>('SELECT id,name,slug,description FROM cms_users WHERE NOT disabled')).rows.map(u=>({...u,link:`${SITE_URL}/author/${u.slug}/`}));}catch{return[{id:1,name:'ToolValueLab',slug:'toolvaluelab',link:`${SITE_URL}/author/toolvaluelab/`,description:'Independent SaaS, AI tool, and cloud pricing benchmarks.'}];}});
const getTermRows=cache(async()=>{try{return await query<{id:number;kind:string;name:string;slug:string}>('SELECT id,kind,name,slug FROM cms_terms');}catch{return{rows:FALLBACK_TERMS};}});
async function post(p:PostRow,d:Document=p.published_document!):Promise<WPPost>{const [users,terms]=await Promise.all([getUsers(),getTermRows()]);const author=users.find(a=>a.id===p.author_id),date=new Date(p.published_at||p.created_at).toISOString().replace(/Z$/,'');const mod=new Date(p.public_modified_at||p.modified_at).toISOString().replace(/Z$/,'');const linked=(ids:number[],kind:string)=>ids.flatMap(id=>{const t=terms.rows.find(x=>x.id===id);return t?[{...t,link:`${SITE_URL}/${kind}/${t.slug}/`}]:[];});return{id:p.id,status:'publish',slug:d.slug,link:`${SITE_URL}/${d.slug}/`,date,date_gmt:date,modified:mod,modified_gmt:mod,title:{rendered:d.title},excerpt:{rendered:d.excerpt},content:{rendered:d.html},author:p.author_id,featured_media:0,categories:d.categories,tags:d.tags,nexilo_seo:d.seo,_embedded:{author:author?[author]:[],media:d.featuredImage?[{source_url:d.featuredImage,alt_text:d.imageAlt}]:[],terms:[linked(d.categories,'category'),linked(d.tags,'tag')]}};}
export const getAllPosts=cache(async()=>{
  const fallback=loadEditorialFallback();
  const rows=await records();
  if(!rows)return fallback;
  const dbPosts=await Promise.all(rows.filter(p=>p.kind==='post').map(p=>post(p)));
  const bySlug=new Map(dbPosts.map(p=>[normalizedSegment(p.slug),p]));
  for(const fp of fallback){
    const key=normalizedSegment(fp.slug);
    const existing=bySlug.get(key);
    if(!existing){
      bySlug.set(key,fp);
    }else if(fp.content.rendered.length>existing.content.rendered.length){
      bySlug.set(key,{...existing,title:fp.title,excerpt:fp.excerpt,content:fp.content,nexilo_seo:fp.nexilo_seo??existing.nexilo_seo});
    }
  }
  return Array.from(bySlug.values()).sort((a,b)=>b.date.localeCompare(a.date));
});export async function getPosts(page=1,perPage=8){return(await getAllPosts()).slice((page-1)*perPage,page*perPage);}export async function getPostBySlug(slug:string){return(await getAllPosts()).find(p=>normalizedSegment(p.slug)===normalizedSegment(slug));}
export async function getPages():Promise<WPPage[]>{const rows=await records();if(!rows)return[];return Promise.all(rows.filter(p=>p.kind==='page').map(async p=>{const x=await post(p);return{id:x.id,slug:x.slug,link:x.link,title:x.title,content:x.content,date:x.date,modified:x.modified,modified_gmt:x.modified_gmt,nexilo_seo:x.nexilo_seo};}));}export async function getPage(s:string){return(await getPages()).find(p=>normalizedSegment(p.slug)===normalizedSegment(s));}
async function taxonomy(kind:'category'|'tag'):Promise<WPCategory[]>{let ts:{id:number;slug:string;name:string}[]=[];try{ts=(await query<{id:number;slug:string;name:string}>('SELECT id,slug,name FROM cms_terms WHERE kind=$1',[kind])).rows;}catch{ts=FALLBACK_TERMS.filter(t=>t.kind===kind);}const posts=await getAllPosts();return ts.map(t=>({id:t.id,slug:t.slug,name:t.name,link:`${SITE_URL}/${kind}/${t.slug}/`,count:posts.filter(p=>(kind==='category'?p.categories:p.tags).includes(t.id)).length}));}
export async function getCategories(){return taxonomy('category');}export async function getTags(){return taxonomy('tag');}export async function getCategory(s:string){return(await getCategories()).find(t=>normalizedSegment(t.slug)===normalizedSegment(s));}export async function getUser(s:string){return(await getUsers()).find(t=>normalizedSegment(t.slug)===normalizedSegment(s));}
export async function assertPublic(id:number){if(id>=100000)return true;try{return(await query("SELECT id FROM cms_posts WHERE id=$1 AND status='published'",[id])).rows.length>0;}catch{return id>=1000;}}
export async function resolveRedirect(s:string){try{const p=(await query<{slug:string}>("SELECT p.published_document->>'slug' AS slug FROM cms_redirects r JOIN cms_posts p ON p.id=r.post_id WHERE r.slug=$1 AND p.status='published'",[normalizedSegment(s)])).rows[0];return p?`/${p.slug}/`:null;}catch{return null;}}
const editorialCovers = new Map<string, string>([
  ["vercel-vs-cloudflare-workers-pages-nextjs-hosting-cost-2026","Vercel vs Cloudflare — Workers, Pages and Next.js costs (cloud beside a triangular server)"],
  ["claude-code-vs-openai-codex-vs-cursor-pricing-2026","Claude Code vs Codex vs Cursor — AI coding tool pricing (three code terminals)"],
  ["best-ai-tools-for-small-ecommerce-businesses-2026","AI Tools for Small Stores — E-commerce workflows (shopping bag with ai spark)"],
  ["turso-vs-supabase-vs-neon-serverless-database-pricing-2026","Turso vs Supabase vs Neon — Serverless database pricing (three database stacks)"],
  ["linear-vs-jira-vs-shortcut-engineering-team-roi-2026","Linear vs Jira vs Shortcut — Engineering workflow and pricing (project board with task cards)"],
  ['trigger-dev-vs-inngest-vs-bullmq-background-jobs-2026', 'Trigger.dev vs Inngest vs BullMQ — AI agents, Background jobs'],
  ['playwright-vs-cypress-ci-parallel-testing-cost-2026', 'Playwright vs Cypress — CI sharding, Runner costs'],
  ['stripe-vs-paddle-vs-lemon-squeezy-saas-merchant-fees-2026', 'Stripe vs Paddle vs Lemon Squeezy — SaaS fees, Global tax'],
  ['upstash-redis-vs-valkey-serverless-rate-limiting-cost-2026', 'Upstash Redis vs Valkey — Rate limiting, Edge costs'],
  ['sentry-vs-axiom-vs-better-stack-nextjs-logging-cost-2026', 'Sentry vs Axiom vs Better Stack — SaaS logs, Observability costs'],
  ['clerk-vs-auth0-vs-better-auth-nextjs-pricing-2026', 'Clerk vs Auth0 vs Better Auth — Next.js pricing, 50K users'],
  ['resend-vs-postmark-vs-aws-ses-saas-transactional-email-2026', 'Resend vs Postmark vs Amazon SES — 100K emails, Delivery costs'],
  ['resend-vs-postmark-vs-sendgrid-pricing-2026', '3D metallic cloud mail server node emitting glowing cyan and violet API data streams toward translucent glass email envelopes representing Resend vs Postmark vs SendGrid'],
  ['posthog-vs-plausible-vs-umami-privacy-analytics-2026', 'PostHog vs Plausible vs Umami — Privacy, Analytics pricing'],
  ['browser-client-side-image-compression-vs-cloudinary-2026', 'Image Compression Browser vs Cloudinary — Speed, Uploads, Privacy'],
  ['nextjs-static-export-vs-isr-vercel-bandwidth-2026', 'Next.js Hosting Static vs ISR — Vercel, Bandwidth'],
  ['cloudflare-r2-vs-aws-s3-egress-cost-calculator-2026', 'Cloudflare R2 vs Amazon S3 — Data transfer, Egress costs'],
  ['cursor-rules-vs-windsurf-rules-monorepo-guide-2026', 'Cursor Rules vs Windsurf Rules — Monorepo setup guide'],
  ['pgvector-vs-pinecone-vs-qdrant-rag-cost-2026', 'pgvector vs Pinecone vs Qdrant — Vector search, RAG costs'],
  ['notion-ai-vs-microsoft-copilot-productivity-roi-2026', 'Notion AI vs Microsoft Copilot — Productivity, ROI'],
  ['supabase-vs-firebase-pricing-vector-comparison-2026', 'Supabase vs Firebase — Database pricing, Vectors'],
  ['lovable-vs-bolt-new-vs-v0-ai-app-builders-2026', 'Lovable vs Bolt.new vs v0 — AI app builders compared'],
  ['n8n-vs-make-vs-zapier-automation-costs-2026', 'n8n vs Make vs Zapier — Workflow automation costs'],
  ['n8n-vs-zapier-vs-make-relay-ai-workflow-2026', '3D translucent glass workflow nodes linked by glowing cyan and violet automation pipelines representing n8n vs Zapier vs Make vs Relay'],
  ['perplexity-pro-vs-chatgpt-plus-vs-claude-research-2026', 'Perplexity Pro vs ChatGPT Plus — Claude, AI research tools'],
  ['deepseek-v3-r1-vs-chatgpt-business-2026', 'DeepSeek vs ChatGPT Business AI — V3, R1, Team workflows'],
  ['cursor-vs-github-copilot-2026', 'Cursor vs GitHub Copilot — AI coding assistants'],
  ['clickup-vs-monday-vs-asana-small-teams-2026', 'ClickUp vs monday vs Asana — Small team project planning'],
  ['asana-vs-clickup-vs-trello-small-teams-2026', 'Asana vs ClickUp vs Trello — Task boards, Small teams'],
  ['mailchimp-vs-brevo-vs-kit-small-business-email-marketing-2026', 'Mailchimp vs Brevo vs Kit — Small business email marketing'],
  ['openai-pierre-computer-acquisition-codex-2026', 'OpenAI & Pierre What it means for Codex — Developer tools, Acquisition'],
  ['openai-gpt-6-cyber-access-business-impact-2026', 'OpenAI GPT-6 Cyber Access — Business impact, AI security'],
  ['small-business-cybersecurity-checklist-2026', 'Small Business Cybersecurity — A practical security checklist'],
  ['zapier-vs-make-automation-costs-2026', 'Zapier vs Make Automation Costs — Workflow pricing compared'],
  ['vercel-vs-render-nextjs-hosting-2026', 'Vercel vs Render Next.js Hosting — Deployment, Platform costs'],
  ['microsoft-365-copilot-usage-metrics-october-2026', 'Microsoft 365 Copilot Usage — October 2026, Key metrics'],
  ['hubspot-vs-pipedrive-vs-zoho-crm-five-person-team-2026', 'HubSpot vs Pipedrive vs Zoho CRM — CRM for a five-person team'],
  ['zoho-analytics-2026-ai-agents-update', 'Zoho Analytics AI Agents — 2026 product update'],
  ['best-ai-tools-for-small-businesses-2026', 'Best AI Tools Small Business — A practical buying guide'],
  ['ai-marketing-automation-small-businesses-2026', '3D translucent glass marketing funnel with glowing cyan and violet email envelopes flowing into CRM spheres representing HubSpot vs ActiveCampaign vs Brevo'],
  ['best-ai-tools-cross-border-ecommerce-2026', '3D translucent glass globe encircled by glowing cyan and violet shipping arcs, metallic parcels, payment shields, and AI translation crystal nodes representing cross-border e-commerce AI tools'],
  ['coolify-vs-vercel-self-hosted-nextjs-cost-2026', '3D translucent glass server racks, rounded container pods, and glowing cyan and violet fiber-optic arcs connecting to floating cloud prisms representing Coolify vs Vercel Next.js hosting'],
  ['imgix-vs-cloudinary-image-cdn-pricing-comparison-2026', '3D translucent glass photo frames and glowing cyan and violet edge-delivery fiber arcs representing Imgix vs Cloudinary image CDN optimization'],
  ['best-ai-tools-b2b-ecommerce-revenue-growth-2026', '3D translucent glass revenue growth dashboard with ascending cyan and violet bars representing Best AI Tools for B2B E-Commerce'],
  ['how-to-measure-microsoft-copilot-roi-active-usage-2026', '3D translucent glass KPI dashboard gauge with glowing cyan and violet usage trend rings representing Microsoft Copilot ROI measurement'],
  ['cybersecurity-checklist-financial-institutions-fintech-2026', '3D translucent glass shield with glowing cyan and violet biometric security rings representing 2026 FinTech cybersecurity controls'],
  ['pipedrive-vs-hubspot-vs-zoho-crm-client-delivery-2026', 'Three translucent 3D glass pipeline stages connected by glowing cyan and violet nodes representing Pipedrive vs HubSpot vs Zoho CRM'],
  ['clerk-vs-auth0-javascript-saas-authentication-2026', '3D translucent glass identity keycard and twin cyan and violet authentication rings representing Clerk vs Auth0 JavaScript SaaS auth'],
  ['plausible-vs-umami-self-hosted-analytics-2026', '3D translucent glass privacy analytics wave chart with glowing cyan and violet curves representing Plausible vs Umami analytics'],
]);

export function cover(p: WPPost) {
  const alt = editorialCovers.get(p.slug);
  if (alt) return {url: `/covers/${p.slug}.webp`, alt};
  const media = p._embedded?.media?.[0];
  return media ? {url: media.source_url, alt: media.alt_text || p.title.rendered} : null;
}
export function authorOf(p:WPPost){return p._embedded?.author?.[0]||{id:p.author,name:'ToolValueLab',slug:'toolvaluelab',link:'/author/toolvaluelab/'};}export function categoriesOf(p:WPPost){return p._embedded?.terms?.[0]||[];}export function postPath(p:WPPost){return new URL(p.link).pathname;}
