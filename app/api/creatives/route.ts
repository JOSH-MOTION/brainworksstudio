import { NextResponse } from 'next/server';
import { getActiveCreatives } from '@/lib/creatives-server';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const creatives = await getActiveCreatives();
    return NextResponse.json(creatives, {
      headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' },
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to list creatives', debug: error.message }, { status: 500 });
  }
}
