import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, isAuthError } from '@/lib/require-admin';
import { revokeInvitation } from '@/lib/creative-invitations-server';

export const dynamic = 'force-dynamic';

// Revoking is the only destructive action on an invitation — we never
// delete the record, so there's a permanent trail of who invited whom.
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isAuthError(auth)) return auth;

  try {
    await revokeInvitation(params.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to revoke invitation', debug: error.message }, { status: 500 });
  }
}
