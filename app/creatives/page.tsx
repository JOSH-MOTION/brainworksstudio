import type { Metadata } from 'next';
import { getActiveCreatives } from '@/lib/creatives-server';
import CreativesPageClient from './CreativesPageClient';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://brainworksstudioafrica.com';

export const metadata: Metadata = {
  title: 'Our Creatives | Brain Works Studio Africa',
  description:
    'Meet the photographers, videographers and designers behind Brain Works Studio Africa — browse their individual portfolios.',
  alternates: { canonical: `${BASE_URL}/creatives` },
  openGraph: {
    title: 'Our Creatives | Brain Works Studio Africa',
    description: 'Meet the photographers, videographers and designers behind Brain Works Studio Africa.',
    url: `${BASE_URL}/creatives`,
    siteName: 'Brain Works Studio Africa',
    type: 'website',
  },
};

export default async function CreativesPage() {
  const creatives = await getActiveCreatives();

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Brain Works Studio Africa Creatives',
    url: `${BASE_URL}/creatives`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: creatives.map((creative, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${BASE_URL}/creatives/${creative.slug}`,
        name: creative.displayName,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <CreativesPageClient creatives={creatives} />
    </>
  );
}
