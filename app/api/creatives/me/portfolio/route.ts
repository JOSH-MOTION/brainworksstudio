import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isAuthError } from '@/lib/require-admin';
import { getPortfolioItemsByCreative } from '@/lib/portfolio-server';

export const dynamic = 'force-dynamic';

// The dashboard's "My Portfolio" list — every project this creative has
// ever created, published or not, queried from the same `portfolio`
// collection the public site and the admin panel read from. There is no
// separate "creative portfolio" table; ownership is just createdBy===uid.
export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  try {
    const items = await getPortfolioItemsByCreative(auth.uid, false);
    return NextResponse.json(items, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to load your portfolio', debug: error.message }, { status: 500 });
  }
}
