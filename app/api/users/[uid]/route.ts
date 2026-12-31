import { NextRequest, NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';

export async function GET(req: NextRequest, { params }: { params: { uid: string } }) {
  try {
    if (!adminDb) {
      return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });
    }

    const { uid } = params;
    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    const userData = userDoc.data()!;
    // Only public fields for team members — a client's own details stay private.
    if (userData.role !== 'client' && userData.role !== 'user') {
      return NextResponse.json({
        uid,
        displayName: userData.displayName,
        role: userData.role,
        description: userData.description,
        profileImageUrl: userData.profileImageUrl,
        socials: userData.socials,
      });
    }
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  } catch (error: any) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { uid: string } }) {
  try {
    if (!adminAuth || !adminDb) {
      return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });
    }

    const { uid } = params;
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const decodedToken = await adminAuth.verifyIdToken(token).catch(() => null);
    if (!decodedToken) {
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }

    // Admin status comes from the requester's own Firestore role, same as
    // everywhere else in the app — not a custom JWT claim, which nothing
    // here ever sets.
    const isSelf = decodedToken.uid === uid;
    let isAdmin = false;
    if (!isSelf) {
      const requesterDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
      isAdmin = requesterDoc.data()?.role === 'admin';
    }
    if (!isSelf && !isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const data = await req.json();

    // A true partial update — only touch fields the caller actually sent, so
    // an admin editing just a client's name can't blank out their other
    // profile fields in the same call.
    const updatedData: Record<string, any> = { updatedAt: new Date().toISOString() };
    if (data.displayName !== undefined) updatedData.displayName = data.displayName;
    if (data.description !== undefined) updatedData.description = data.description;
    if (data.profileImageUrl !== undefined) updatedData.profileImageUrl = data.profileImageUrl;
    if (data.phone !== undefined) updatedData.phone = data.phone;
    if (data.address !== undefined) updatedData.address = data.address;
    if (data.socials !== undefined) updatedData.socials = data.socials;
    // Only an admin may change a role, and only on someone else's account.
    if (isAdmin && !isSelf && data.role !== undefined) updatedData.role = data.role;

    await adminDb.collection('users').doc(uid).set(updatedData, { merge: true });
    return NextResponse.json({ message: 'Profile updated successfully' });
  } catch (error: any) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
