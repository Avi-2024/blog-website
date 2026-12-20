import type { MetadataRoute } from 'next';
import { getAllPosts,getPages,getCategories } from '@/lib/content';
import { SITE_URL } from '@/lib/site';
import { isIndexable } from '@/lib/seo';
export const revalidate = 300;
function modifiedDate(item: { modified: string; modified_gmt?: string }) {
 return new Date(item.modified_gmt ? item.modified_gmt + 'Z' : item.modified + '+05:30');
}
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const [posts,pages,cats]=await Promise.all([getAllPosts(),getPages(),getCategories()]);
 const indexablePosts=posts.filter(p=>isIndexable(p,`${SITE_URL}${new URL(p.link).pathname}`));
 const staticPages=['/image-compression-benchmark/','/contact/','/privacy-policy/','/terms-conditions/','/disclaimer/'];
 const cmsPageUrls=pages.filter(p=>isIndexable(p,`${SITE_URL}${new URL(p.link).pathname}`)).map(p=>`${SITE_URL}${new URL(p.link).pathname}`);
 return [
  {url:`${SITE_URL}/`,changeFrequency:'daily',priority:1},
  {url:`${SITE_URL}/stories/`,changeFrequency:'daily',priority:0.7},
  ...indexablePosts.map(p=>({url:`${SITE_URL}${new URL(p.link).pathname}`,lastModified:modifiedDate(p),changeFrequency:'weekly' as const,priority:0.8})),
  ...indexablePosts.map(p=>({url:`${SITE_URL}/stories${new URL(p.link).pathname}`,lastModified:modifiedDate(p),changeFrequency:'weekly' as const,priority:0.7})),
  ...pages.filter(p=>isIndexable(p,`${SITE_URL}${new URL(p.link).pathname}`)).map(p=>({url:`${SITE_URL}${new URL(p.link).pathname}`,lastModified:modifiedDate(p),changeFrequency:'monthly' as const,priority:0.5})),
  ...staticPages.filter(path=>!cmsPageUrls.includes(`${SITE_URL}${path}`)).map(path=>({url:`${SITE_URL}${path}`,changeFrequency:'monthly' as const,priority:0.5})),
  ...cats.filter(x=>x.count>0&&!x.nexilo_seo?.robots?.includes('noindex')&&(!x.nexilo_seo?.canonical||x.nexilo_seo.canonical===`${SITE_URL}/category/${x.slug}/`)).map(c=>({url:`${SITE_URL}/category/${c.slug}/`,changeFrequency:'weekly' as const,priority:0.5})),
  // If source WordPress marks any URL noindex, exclude it before production release.
 ];
}
