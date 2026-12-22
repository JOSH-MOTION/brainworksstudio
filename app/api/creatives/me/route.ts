import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, isAuthError } from '@/lib/require-admin';
import { adminDb } from '@/lib/firebase-admin';
import { getCreativeByUid } from '@/lib/creatives-server';
import { CreativeSocialLinks } from '@/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;

  const profile = await getCreativeByUid(auth.uid);
  if (!profile) {
    return NextResponse.json({ error: 'No creative profile for this account' }, { status: 404 });
  }
  return NextResponse.json(profile, { headers: { 'Cache-Control': 'private, no-store' } });
}

const ALLOWED_SOCIAL_KEYS = ['instagram', 'tiktok', 'facebook', 'linkedin', 'youtube', 'website'];

function sanitizeSocials(input: unknown): CreativeSocialLinks {
  if (!input || typeof input !== 'object') return {};
  const out: CreativeSocialLinks = {};
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (!ALLOWED_SOCIAL_KEYS.includes(key)) continue;
    if (typeof value !== 'string' || !value.trim()) continue;
    const trimmed = value.trim();
    try {
      // Accept bare handles for socials (not website) by prefixing https://
      // only once there's a `.` or `/`, otherwise require a real URL.
      const url = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
      new URL(url); // throws on anything that isn't a parseable URL
      out[key as keyof CreativeSocialLinks] = url;
    } catch {
      // silently drop unparseable entries rather than failing the whole save
    }
  }
  return out;
}

export async function PUT(request: NextRequest) {
  const auth = await requireAuth(request);
  if (isAuthError(auth)) return auth;
  if (!adminDb) return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });

  const existing = await getCreativeByUid(auth.uid);
  if (!existing) {
    return NextResponse.json({ error: 'No creative profile for this account' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };

    if (typeof body.displayName === 'string' && body.displayName.trim()) {
      updates.displayName = body.displayName.trim();
    }
    if (typeof body.title === 'string') updates.title = body.title.trim();
    if (typeof body.bio === 'string') updates.bio = body.bio.trim();
    if (typeof body.specialisation === 'string') updates.specialisation = body.specialisation.trim();
    if (Array.isArray(body.skills)) {
      updates.skills = body.skills.filter((s: unknown) => typeof s === 'string' && s.trim()).map((s: string) => s.trim());
    }
    if (body.yearsExperience === null || typeof body.yearsExperience === 'number') {
      updates.yearsExperience = body.yearsExperience;
    }
    if (typeof body.location === 'string') updates.location = body.location.trim() || null;
    // Display email only — never the Firebase Auth login credential, which
    // has its own (admin-mediated) change process.
    if (typeof body.email === 'string') {
      const trimmed = body.email.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return NextResponse.json({ error: 'Enter a valid email address' }, { status: 400 });
      }
      updates.email = trimmed.toLowerCase();
    }
    if (typeof body.profileImageUrl === 'string') updates.profileImageUrl = body.profileImageUrl;
    if (typeof body.coverImageUrl === 'string') updates.coverImageUrl = body.coverImageUrl;
    if (typeof body.profilePublished === 'boolean') updates.profilePublished = body.profilePublished;
    if (body.socials !== undefined) updates.socials = sanitizeSocials(body.socials);

    // Slug changes are opt-in and must stay unique; re-generating from the
    // name is NOT automatic on every save, so a creative's shared link never
    // silently breaks just because they tweaked their display name.
    if (typeof body.slug === 'string' && body.slug.trim() && body.slug.trim() !== existing.slug) {
      const requested = body.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
      if (!requested) {
        return NextResponse.json({ error: 'Invalid profile URL' }, { status: 400 });
      }
      const clash = await adminDb.collection('creatives').where('slug', '==', requested).limit(1).get();
      if (!clash.empty && clash.docs[0].id !== auth.uid) {
        return NextResponse.json({ error: 'That profile URL is already taken' }, { status: 409 });
      }
      updates.slug = requested;
    }

    await adminDb.collection('creatives').doc(auth.uid).update(updates);
    const updated = await getCreativeByUid(auth.uid);
    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('PUT /api/creatives/me: error', error);
    return NextResponse.json({ error: 'Failed to update profile', debug: error.message }, { status: 500 });
  }
}
