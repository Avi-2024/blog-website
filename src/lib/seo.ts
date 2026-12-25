import {getCategory,getTags,getUser} from './content';
import {cmsSettings} from './cms-settings';
import type { Metadata } from 'next';
import type { WPPost,WPPage,WPSEO,WPCategory } from './content';
import { stripHtml } from './editorial';
import { SITE_NAME,SITE_URL,SITE_DESCRIPTION,CATEGORY_EDITORIAL } from './site';
import {shouldBlockIndexing} from './indexing';
import { cover,postPath,authorOf } from './content';
// Metadata comes from the live custom CMS published document.
// No imported snapshot can override newer editorial metadata.
export function isIndexable(post:WPPost|WPPage,canonical:string){const seo=post.nexilo_seo;return !seo?.robots?.includes('noindex')&&(!seo?.canonical||seo.canonical===canonical);}
function common(seo:WPSEO|undefined,title:string,url:string,description?:string):Metadata{

 return {title:{absolute:stripHtml(seo?.title||title)},description:seo?.description||description,alternates:{canonical:seo?.canonical||url},
 robots:shouldBlockIndexing()?{index:false,follow:false}:{index:!seo?.robots?.includes('noindex'),follow:!seo?.robots?.includes('nofollow'),noarchive:seo?.robots?.includes('noarchive'),nosnippet:seo?.robots?.includes('nosnippet'),noimageindex:seo?.robots?.includes('noimageindex'),'max-snippet':-1,'max-video-preview':-1,'max-image-preview':'large'},
 openGraph:{title:stripHtml(seo?.ogTitle||seo?.title||title),description:seo?.ogDescription||seo?.description||description,url:seo?.canonical||url,siteName:SITE_NAME,images:seo?.ogImage?[{url:seo.ogImage}]:[]},
 twitter:{card:'summary_large_image',title:stripHtml(seo?.twitterTitle||seo?.ogTitle||seo?.title||title),description:seo?.twitterDescription||seo?.description||description,images:seo?.twitterImage?[seo.twitterImage]:seo?.ogImage?[seo.ogImage]:[]}};
}
// Apply the revision only while the original CMS copy remains in use.
const searchRevisions = new Map<string, {originalTitle: string; originalDescription: string; title: string; description: string}>([
  [
    "zoho-analytics-2026-ai-agents-update",
    {
      "originalTitle": "Zoho Analytics 2026: New AI Agents and Plan Limits | ToolValueLab",
      "originalDescription": "Zoho Analytics added AI agents on October 28, 2026. Explore Ask Zia, plan limits, rollout timing and what small businesses should test.",
      "title": "Zoho Analytics AI Agents: Ask Zia, Plan Limits and Credits",
      "description": "Explore what Ask Zia can do in Zoho Analytics, which plan and credit limits to check, and how to test an AI answer against your sales report."
    }
  ],
  [
    "microsoft-365-copilot-usage-metrics-october-2026",
    {
      "originalTitle": "Microsoft 365 Copilot Usage Report & Adoption Statistics (2026)",
      "originalDescription": "Microsoft Copilot usage report & adoption rate update (2026): see expanded usage statistics, 50-license dashboard limits, Viva privacy rules, and a 30-day review.",
      "title": "Microsoft 365 Copilot Usage Report: How to Measure Adoption",
      "description": "Calculate Copilot adoption from active and eligible users, check dashboard access and run a 30-day review of how your team uses Microsoft 365 Copilot."
    }
  ]
]);

export function postMetadata(post: WPPost): Metadata {
 const revision = searchRevisions.get(post.slug);
 const seo = post.nexilo_seo;
 const revised = revision && seo && seo.title === revision.originalTitle && seo.description === revision.originalDescription
   ? {...seo, title: revision.title, description: revision.description}
   : seo;
 const base = common(revised, post.title.rendered, SITE_URL + postPath(post), stripHtml(post.excerpt.rendered));
 const art = cover(post);
 const branded = art?.url.startsWith('/covers/');
 const image = branded ? art?.url : post.nexilo_seo?.ogImage || art?.url;
 const images = image ? [{url: image, ...(branded ? {width: 1280, height: 720, alt: art?.alt} : {})}] : [];
 return {
   ...base,
   openGraph: {...base.openGraph, type:'article', publishedTime:post.date_gmt+'Z', modifiedTime:post.modified_gmt+'Z', authors:[authorOf(post).name], images},
   twitter: branded ? {...base.twitter, card:'summary_large_image', images} : base.twitter,
 };
}
export function pageMetadata(page:WPPage):Metadata{return common(page.nexilo_seo,page.title.rendered,SITE_URL+new URL(page.link).pathname);}
const homeOgImage = SITE_URL + '/brand/og-home.png';
const homeTitle = 'ToolValueLab | AI Tools, SaaS Reviews & Business Software';
export const homeMetadata:Metadata={title:{absolute:homeTitle},description:SITE_DESCRIPTION,alternates:{canonical:SITE_URL+'/'},openGraph:{title:homeTitle,description:SITE_DESCRIPTION,url:SITE_URL+'/',siteName:SITE_NAME,type:'website',images:[{url:homeOgImage,width:1200,height:630,alt:'ToolValueLab — AI Tools, SaaS Pricing & Cloud Cost Benchmarks'}]},twitter:{card:'summary_large_image',title:homeTitle,description:SITE_DESCRIPTION,images:[homeOgImage]}};

export async function homepageMetadata():Promise<Metadata>{const settings=await cmsSettings();const seo=settings?.homeSeo;const withOg={...seo,ogImage:seo?.ogImage||homeOgImage,twitterImage:seo?.twitterImage||homeOgImage};return settings?common(withOg,homeTitle,SITE_URL+'/',SITE_DESCRIPTION):homeMetadata;}

export async function archiveMetadata(kind:'category'|'tag'|'author',slug:string,page=1):Promise<Metadata>{
 const record=kind==='category'?await getCategory(slug):kind==='tag'?(await getTags()).find(t=>decodeURIComponent(t.slug)===decodeURIComponent(slug)):await getUser(slug);
 const path=`/${kind}/${slug}/${page>1?'page/'+page+'/':''}`;const suffix=page>1?' — Page '+page:'';if(!record)return {title:'Not found',robots:{index:false,follow:false}};const baseTitle=stripHtml(record.name);const title=baseTitle+suffix;
 if(kind==='author')return {title,robots:{index:false,follow:!shouldBlockIndexing()},alternates:{canonical:SITE_URL+path}};
 const seo=(record as WPCategory).nexilo_seo;
 const description=kind==='category'?CATEGORY_EDITORIAL[slug]?.description:undefined;
 const metadata=common(seo,title+' - '+SITE_NAME,SITE_URL+path,description);
 if(page>1){
   const pagedTitle = stripHtml(seo?.title || baseTitle) + suffix;
   metadata.title = {absolute:pagedTitle};
   metadata.alternates = {canonical:SITE_URL+path};
   metadata.openGraph = {...metadata.openGraph,title:pagedTitle,url:SITE_URL+path};
   metadata.twitter = {...metadata.twitter,title:pagedTitle};
 }
 if(!record||(kind==='tag'&&!seo?.robots)||('count' in record&&!record.count))metadata.robots={index:false,follow:!shouldBlockIndexing()};
 return metadata;
}
