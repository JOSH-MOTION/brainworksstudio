import crypto from 'crypto';
import { adminDb } from '@/lib/firebase-admin';
import { CreativeInvitation } from '@/types';

const COLLECTION = 'creativeInvitations';
const EXPIRY_DAYS = 7;

function mapInvitation(id: string, data: FirebaseFirestore.DocumentData): CreativeInvitation {
  return {
    id,
    email: data.email || '',
    invitedBy: data.invitedBy || '',
    invitedByName: data.invitedByName || '',
    status: data.status || 'pending',
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() || data.createdAt || new Date().toISOString(),
    expiresAt: data.expiresAt?.toDate?.()?.toISOString?.() || data.expiresAt || new Date().toISOString(),
    acceptedAt: data.acceptedAt?.toDate?.()?.toISOString?.() || data.acceptedAt || null,
    acceptedUid: data.acceptedUid ?? null,
  };
}

function newExpiry(): string {
  return new Date(Date.now() + EXPIRY_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

/** True if this email already has an active creative profile. */
export async function emailIsAlreadyCreative(email: string): Promise<boolean> {
  if (!adminDb) return false;
  const snapshot = await adminDb.collection('creatives').where('email', '==', email.toLowerCase()).limit(1).get();
  return !snapshot.empty;
}

/** Finds an existing pending invitation for this email, if any. */
export async function findPendingInvitationByEmail(email: string): Promise<CreativeInvitation | null> {
  if (!adminDb) return null;
  const snapshot = await adminDb
    .collection(COLLECTION)
    .where('email', '==', email.toLowerCase())
    .where('status', '==', 'pending')
    .limit(1)
    .get();
  if (snapshot.empty) return null;
  return mapInvitation(snapshot.docs[0].id, snapshot.docs[0].data());
}

/** Creates a brand-new invitation with a fresh token (the document id). */
export async function createInvitation(
  email: string,
  invitedBy: string,
  invitedByName: string
): Promise<CreativeInvitation> {
  if (!adminDb) throw new Error('Firebase Admin not initialized');
  const token = crypto.randomBytes(32).toString('hex');
  const now = new Date().toISOString();
  const record = {
    email: email.toLowerCase(),
    invitedBy,
    invitedByName,
    status: 'pending' as const,
    createdAt: now,
    expiresAt: newExpiry(),
    acceptedAt: null,
    acceptedUid: null,
  };
  await adminDb.collection(COLLECTION).doc(token).set(record);
  return { id: token, ...record };
}

export async function getInvitationByToken(token: string): Promise<CreativeInvitation | null> {
  if (!adminDb) return null;
  const doc = await adminDb.collection(COLLECTION).doc(token).get();
  if (!doc.exists) return null;
  return mapInvitation(doc.id, doc.data()!);
}

/** True only when the invitation is pending and not past its expiry. */
export function isInvitationUsable(invitation: CreativeInvitation): boolean {
  return invitation.status === 'pending' && new Date(invitation.expiresAt).getTime() > Date.now();
}

export async function listInvitations(): Promise<CreativeInvitation[]> {
  if (!adminDb) return [];
  const snapshot = await adminDb.collection(COLLECTION).orderBy('createdAt', 'desc').get();
  return snapshot.docs.map((doc) => mapInvitation(doc.id, doc.data()));
}

/** Bumps the expiry so the same link keeps working, for a "Resend" action. */
export async function resendInvitation(token: string): Promise<CreativeInvitation | null> {
  if (!adminDb) return null;
  const ref = adminDb.collection(COLLECTION).doc(token);
  const doc = await ref.get();
  if (!doc.exists || doc.data()?.status !== 'pending') return null;
  await ref.update({ expiresAt: newExpiry() });
  const updated = await ref.get();
  return mapInvitation(updated.id, updated.data()!);
}

export async function revokeInvitation(token: string): Promise<void> {
  if (!adminDb) return;
  await adminDb.collection(COLLECTION).doc(token).update({ status: 'revoked' });
}

export async function markInvitationAccepted(token: string, uid: string): Promise<void> {
  if (!adminDb) return;
  await adminDb.collection(COLLECTION).doc(token).update({
    status: 'accepted',
    acceptedAt: new Date().toISOString(),
    acceptedUid: uid,
  });
}
