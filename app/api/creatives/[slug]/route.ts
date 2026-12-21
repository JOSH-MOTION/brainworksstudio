import { NextRequest, NextResponse } from 'next/server';
import { getPublicCreativeBySlug } from '@/lib/creatives-server';
import { getPortfolioItemsByCreative } from '@/lib/portfolio-server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const profile = await getPublicCreativeBySlug(params.slug);
    if (!profile) {
      return NextResponse.json({ error: 'Creative not found' }, { status: 404 });
    }
    const portfolio = await getPortfolioItemsByCreative(profile.uid, true);
    return NextResponse.json(
      { profile, portfolio },
      { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } }
    );
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to load creative profile', debug: error.message }, { status: 500 });
  }
}
