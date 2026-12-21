import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';

// Shared admin-auth check used by the sms-contacts / sms routes — same
// bearer-token + users/{uid}.role==='admin' pattern as the rest of /api/admin.
export async function requireAdmin(request: NextRequest): Promise<{ uid: string } | NextResponse> {
  if (!adminAuth || !adminDb) {
    return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });
  }

  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized: Missing or invalid token' }, { status: 401 });
  }

  const token = authHeader.replace('Bearer ', '');
  let decodedToken;
  try {
    decodedToken = await adminAuth.verifyIdToken(token);
  } catch {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }

  const userDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
  if (userDoc.data()?.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  return { uid: decodedToken.uid };
}

// Same bearer-token verification as requireAdmin, but for any authenticated
// user — the creative dashboard/portfolio routes need "is this a real,
// logged-in account" without requiring the admin role.
export async function requireAuth(request: NextRequest): Promise<{ uid: string } | NextResponse> {
  if (!adminAuth) {
    return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });
  }

  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Unauthorized: Missing or invalid token' }, { status: 401 });
  }

  const token = authHeader.replace('Bearer ', '');
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    return { uid: decodedToken.uid };
  } catch {
    return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
  }
}

/** True if `result` is the error NextResponse rather than the success shape. */
export function isAuthError(result: { uid: string } | NextResponse): result is NextResponse {
  return result instanceof NextResponse;
}
