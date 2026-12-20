import {SITE_NAME, SITE_URL, SITE_DESCRIPTION} from '@/lib/site';
import {homepageMetadata} from '@/lib/seo';
import {LatestFeed} from '@/components/LatestFeed';
import {LegacyQueryRedirect} from '@/components/LegacyQueryRedirect';

export const revalidate=300;
export const generateMetadata=homepageMetadata;
export default function Home(){
  const website = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': SITE_URL + '/#website',
    url: SITE_URL + '/',
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: 'en',
    publisher: {'@id': SITE_URL + '/#organization'},
  };
  return <>
    <LegacyQueryRedirect/>
    <LatestFeed/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(website).replace(/</g, '\\u003c')}}/>
  </>;
}
