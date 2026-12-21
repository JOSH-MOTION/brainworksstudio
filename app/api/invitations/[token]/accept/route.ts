import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { getInvitationByToken, isInvitationUsable, markInvitationAccepted } from '@/lib/creative-invitations-server';
import { generateUniqueSlug } from '@/lib/creatives-server';

export const dynamic = 'force-dynamic';

// Public on purpose (same reasoning as the GET above) — this is the one and
// only place a new Firebase Auth account can be created for the creative
// platform. There's no other sign-up route: an invitation token is required.
export async function POST(request: NextRequest, { params }: { params: { token: string } }) {
  if (!adminAuth || !adminDb) {
    return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });
  }

  try {
    const invitation = await getInvitationByToken(params.token);
    if (!invitation) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
    }
    if (!isInvitationUsable(invitation)) {
      return NextResponse.json({ error: 'This invitation is no longer valid' }, { status: 410 });
    }

    const { displayName, password } = await request.json();
    if (!displayName || typeof displayName !== 'string' || !displayName.trim()) {
      return NextResponse.json({ error: 'Your name is required' }, { status: 400 });
    }
    if (!password || typeof password !== 'string' || password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters' }, { status: 400 });
    }

    // Email ownership is verified by possession of the unique invitation
    // link itself (sent only to that address) — this is the "verify email
    // ownership" step from the invitation workflow.
    const firebaseUser = await adminAuth.createUser({
      email: invitation.email,
      password,
      displayName: displayName.trim(),
      emailVerified: true,
    });

    const now = new Date().toISOString();
    await adminDb.collection('users').doc(firebaseUser.uid).set({
      uid: firebaseUser.uid,
      email: invitation.email,
      displayName: displayName.trim(),
      role: 'user',
      createdAt: now,
    });

    const slug = await generateUniqueSlug(displayName.trim());
    await adminDb.collection('creatives').doc(firebaseUser.uid).set({
      uid: firebaseUser.uid,
      slug,
      displayName: displayName.trim(),
      title: '',
      bio: '',
      specialisation: '',
      skills: [],
      yearsExperience: null,
      location: null,
      profileImageUrl: null,
      coverImageUrl: null,
      email: invitation.email,
      socials: {},
      active: true,
      profilePublished: false,
      createdAt: now,
      updatedAt: now,
    });

    await markInvitationAccepted(params.token, firebaseUser.uid);

    return NextResponse.json({ success: true, email: invitation.email }, { status: 201 });
  } catch (error: any) {
    console.error('POST /api/invitations/[token]/accept: error', error);
    if (error.code === 'auth/email-already-exists') {
      return NextResponse.json({ error: 'An account already exists for this email. Try signing in instead.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to set up your account', debug: error.message }, { status: 500 });
  }
}
