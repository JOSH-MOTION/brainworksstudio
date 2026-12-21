import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, isAuthError } from '@/lib/require-admin';
import { adminDb } from '@/lib/firebase-admin';

export const dynamic = 'force-dynamic';

// Deactivate / reactivate a creative. This never deletes their account or
// their projects — a deactivated creative's public profile and portfolio
// items simply stop appearing (getPublicCreativeBySlug / getActiveCreatives
// both filter on active===true), and they lose dashboard access the same way
// (lib/require-creative-dashboard checks the same flag).
export async function PATCH(request: NextRequest, { params }: { params: { uid: string } }) {
  const auth = await requireAdmin(request);
  if (isAuthError(auth)) return auth;
  if (!adminDb) return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });

  try {
    const { active } = await request.json();
    if (typeof active !== 'boolean') {
      return NextResponse.json({ error: 'active (boolean) is required' }, { status: 400 });
    }

    const ref = adminDb.collection('creatives').doc(params.uid);
    const doc = await ref.get();
    if (!doc.exists) {
      return NextResponse.json({ error: 'Creative not found' }, { status: 404 });
    }

    await ref.update({ active, updatedAt: new Date().toISOString() });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update creative', debug: error.message }, { status: 500 });
  }
}
