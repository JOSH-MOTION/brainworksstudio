import { adminDb } from '@/lib/firebase-admin';
import { CreativeProfile } from '@/types';

const COLLECTION = 'creatives';

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Generates a unique slug from a display name, appending -2, -3, ... on collision. */
export async function generateUniqueSlug(displayName: string): Promise<string> {
  if (!adminDb) throw new Error('Firebase Admin not initialized');
  const base = toSlug(displayName) || 'creative';
  let candidate = base;
  let attempt = 1;
  // Small, bounded collection — a sequential existence check per attempt is fine.
  while (true) {
    const existing = await adminDb.collection(COLLECTION).where('slug', '==', candidate).limit(1).get();
    if (existing.empty) return candidate;
    attempt += 1;
    candidate = `${base}-${attempt}`;
  }
}

function mapCreative(id: string, data: FirebaseFirestore.DocumentData): CreativeProfile {
  return {
    uid: id,
    slug: data.slug || id,
    displayName: data.displayName || '',
    title: data.title || '',
    bio: data.bio || '',
    specialisation: data.specialisation || '',
    skills: data.skills || [],
    yearsExperience: data.yearsExperience ?? null,
    location: data.location ?? null,
    profileImageUrl: data.profileImageUrl ?? null,
    coverImageUrl: data.coverImageUrl ?? null,
    email: data.email || '',
    socials: data.socials || {},
    active: data.active !== false,
    profilePublished: data.profilePublished === true,
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() || data.createdAt || new Date().toISOString(),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || data.updatedAt || new Date().toISOString(),
  };
}

/** Public directory listing: active + published only. */
export async function getActiveCreatives(): Promise<CreativeProfile[]> {
  if (!adminDb) return [];
  const snapshot = await adminDb
    .collection(COLLECTION)
    .where('active', '==', true)
    .where('profilePublished', '==', true)
    .get();
  return snapshot.docs
    .map((doc) => mapCreative(doc.id, doc.data()))
    .sort((a, b) => a.displayName.localeCompare(b.displayName));
}

/** Every creative, regardless of active/published state — admin management only. */
export async function getAllCreatives(): Promise<CreativeProfile[]> {
  if (!adminDb) return [];
  const snapshot = await adminDb.collection(COLLECTION).get();
  return snapshot.docs
    .map((doc) => mapCreative(doc.id, doc.data()))
    .sort((a, b) => a.displayName.localeCompare(b.displayName));
}

export async function getCreativeByUid(uid: string): Promise<CreativeProfile | null> {
  if (!adminDb) return null;
  const doc = await adminDb.collection(COLLECTION).doc(uid).get();
  if (!doc.exists) return null;
  return mapCreative(doc.id, doc.data()!);
}

/** Public profile lookup — only returns active + published profiles. */
export async function getPublicCreativeBySlug(slug: string): Promise<CreativeProfile | null> {
  if (!adminDb) return null;
  const snapshot = await adminDb.collection(COLLECTION).where('slug', '==', slug).limit(1).get();
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  const profile = mapCreative(doc.id, doc.data());
  if (!profile.active || !profile.profilePublished) return null;
  return profile;
}

/**
 * Batch display-info lookup for denormalizing portfolio cards (name + slug
 * to link to the creative's profile) without one query per item.
 */
export async function getCreativeDisplayMap(
  uids: string[]
): Promise<Map<string, { uid: string; displayName: string; slug: string }>> {
  const map = new Map<string, { uid: string; displayName: string; slug: string }>();
  if (!adminDb) return map;
  const unique = Array.from(new Set(uids.filter(Boolean)));
  if (unique.length === 0) return map;

  // Firestore getAll() takes individual doc refs — fine at this scale (one
  // portfolio page's worth of distinct creatives, not an unbounded fan-out).
  const refs = unique.map((uid) => adminDb!.collection(COLLECTION).doc(uid));
  const docs = await adminDb.getAll(...refs);
  for (const doc of docs) {
    if (doc.exists) {
      const data = doc.data()!;
      map.set(doc.id, { uid: doc.id, displayName: data.displayName || '', slug: data.slug || doc.id });
    }
  }
  return map;
}
