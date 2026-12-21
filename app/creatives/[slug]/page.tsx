import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPublicCreativeBySlug } from '@/lib/creatives-server';
import { getPortfolioItemsByCreative } from '@/lib/portfolio-server';
import CreativeProfileClient from './CreativeProfileClient';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://brainworksstudioafrica.com';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const profile = await getPublicCreativeBySlug(params.slug);
  if (!profile) {
    return { title: 'Creative Not Found | Brain Works Studio Africa' };
  }
  const title = `${profile.displayName}${profile.title ? ` — ${profile.title}` : ''} | Brain Works Studio Africa`;
  const description = profile.bio || `${profile.displayName}, a creative at Brain Works Studio Africa.`;
  const url = `${BASE_URL}/creatives/${profile.slug}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Brain Works Studio Africa',
      type: 'profile',
      images: profile.profileImageUrl ? [{ url: profile.profileImageUrl, width: 800, height: 800, alt: profile.displayName }] : undefined,
    },
  };
}

export default async function CreativeProfilePage({ params }: Props) {
  const profile = await getPublicCreativeBySlug(params.slug);
  if (!profile) {
    notFound();
  }

  const portfolio = await getPortfolioItemsByCreative(profile.uid, true);

  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.displayName,
    jobTitle: profile.title || undefined,
    url: `${BASE_URL}/creatives/${profile.slug}`,
    image: profile.profileImageUrl || undefined,
    worksFor: { '@type': 'Organization', name: 'Brain Works Studio Africa', url: BASE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <CreativeProfileClient profile={profile} portfolio={portfolio} />
    </>
  );
}
