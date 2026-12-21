import { NextRequest, NextResponse } from 'next/server';
import { getInvitationByToken, isInvitationUsable } from '@/lib/creative-invitations-server';

export const dynamic = 'force-dynamic';

// Public on purpose — the accept page needs to show "invited as you@x.com"
// before the creative has an account to authenticate with. The token itself
// (a 64-char random hex string) is the only thing that gates this.
export async function GET(request: NextRequest, { params }: { params: { token: string } }) {
  try {
    const invitation = await getInvitationByToken(params.token);
    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
    }
    if (!isInvitationUsable(invitation)) {
      return NextResponse.json(
        { error: invitation.status === 'accepted' ? 'This invitation has already been used' : 'This invitation is no longer valid' },
        { status: 410 }
      );
    }
    return NextResponse.json({ email: invitation.email, invitedByName: invitation.invitedByName });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to look up invitation', debug: error.message }, { status: 500 });
  }
}
