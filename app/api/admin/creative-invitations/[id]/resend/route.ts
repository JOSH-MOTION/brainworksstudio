import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, isAuthError } from '@/lib/require-admin';
import { adminDb } from '@/lib/firebase-admin';
import { resendInvitation } from '@/lib/creative-invitations-server';
import { sendCreativeInvitation } from '@/lib/nodemailer';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdmin(request);
  if (isAuthError(auth)) return auth;

  try {
    const invitation = await resendInvitation(params.id);
    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found or no longer pending' }, { status: 404 });
    }
    const adminData = (await adminDb?.collection('users').doc(auth.uid).get())?.data();
    const adminName = adminData?.displayName
      ? `${adminData.displayName}${adminData.jobTitle ? `, ${adminData.jobTitle}` : ''}`
      : 'The Brain Works Studio Africa team';
    const baseUrl = request.nextUrl.origin;
    await sendCreativeInvitation(invitation.email, `${baseUrl}/invite/${invitation.id}`, adminName);
    return NextResponse.json({ invitation });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to resend invitation', debug: error.message }, { status: 500 });
  }
}
