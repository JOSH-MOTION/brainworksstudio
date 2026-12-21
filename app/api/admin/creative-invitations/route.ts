import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin, isAuthError } from '@/lib/require-admin';
import { adminDb } from '@/lib/firebase-admin';
import {
  createInvitation,
  findPendingInvitationByEmail,
  emailIsAlreadyCreative,
  listInvitations,
} from '@/lib/creative-invitations-server';
import { sendCreativeInvitation } from '@/lib/nodemailer';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isAuthError(auth)) return auth;

  try {
    const invitations = await listInvitations();
    return NextResponse.json(invitations, { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to list invitations', debug: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (isAuthError(auth)) return auth;

  try {
    const { email } = await request.json();
    if (!email || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'A valid email address is required' }, { status: 400 });
    }
    const normalized = email.toLowerCase().trim();

    if (await emailIsAlreadyCreative(normalized)) {
      return NextResponse.json({ error: 'This email already has a creative account' }, { status: 409 });
    }

    const existingPending = await findPendingInvitationByEmail(normalized);
    const adminData = (await adminDb?.collection('users').doc(auth.uid).get())?.data();
    const adminName = adminData?.displayName
      ? `${adminData.displayName}${adminData.jobTitle ? `, ${adminData.jobTitle}` : ''}`
      : 'The Brain Works Studio Africa team';

    const invitation = existingPending ?? (await createInvitation(normalized, auth.uid, adminName));

    // Derive the link from wherever this request actually came from, rather
    // than a NEXT_PUBLIC_APP_URL that can drift out of sync (e.g. still
    // pointing at localhost after copying env vars into production).
    const baseUrl = request.nextUrl.origin;
    const inviteUrl = `${baseUrl}/invite/${invitation.id}`;
    await sendCreativeInvitation(normalized, inviteUrl, adminName);

    return NextResponse.json({ invitation }, { status: 201 });
  } catch (error: any) {
    console.error('POST /api/admin/creative-invitations: error', error);
    return NextResponse.json({ error: 'Failed to send invitation', debug: error.message }, { status: 500 });
  }
}
