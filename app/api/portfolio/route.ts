import { NextResponse, NextRequest } from 'next/server';
import crypto from 'crypto';
import { adminDb, adminAuth } from '@/lib/firebase-admin';
import { uploadToImageKit } from '@/lib/imagekit';
import { PortfolioItem } from '@/types';
import { isAdminRequest, withPinAccess } from '@/lib/portfolio-access';
import { getCreativeByUid } from '@/lib/creatives-server';
import { Query, CollectionReference, DocumentData } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';

// Helper to extract YouTube video ID
function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) return match[1];
  }
  return null;
}

export async function GET(request: NextRequest) {
  console.log('GET /api/portfolio: Starting request');

  try {
    if (!adminDb) {
      console.error('GET /api/portfolio: Firebase Admin not initialized');
      return NextResponse.json(
        { error: 'Service temporarily unavailable', debug: 'Firebase Admin not initialized' },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') as 'photography' | 'videography' | null;
    const category = searchParams.get('category');

    console.log(`GET /api/portfolio: Querying with type=${type}, category=${category}`);

    let query: Query<DocumentData> | CollectionReference<DocumentData> = adminDb.collection('portfolio');

    if (type) {
      query = query.where('type', '==', type);
    }
    if (category && category !== 'undefined' && category !== 'null' && category !== 'all') {
      query = query.where('category', '==', category);
    }

    const portfolioSnapshot = await query.orderBy('createdAt', 'desc').get();
    console.log(`GET /api/portfolio: Found ${portfolioSnapshot.size} items`);

    const portfolioItems = portfolioSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        title: data.title || '',
        type: data.type || 'photography',
        category: data.category || '',
        tags: data.tags || [],
        imageUrls: data.imageUrls || [],
        videoUrl: data.videoUrl || null,
        caption: data.caption || null,
        location: data.location || null,
        brief: data.brief || null,
        clientName: data.clientName || null,
        featured: data.featured || false,
        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt || new Date().toISOString(),
        createdBy: data.createdBy || '',
        clientId: data.clientId || null,
        pin: data.pin || data.downloadPin || null,
        published: data.published !== false,
        showOnCompanyPortfolio: data.showOnCompanyPortfolio !== false,
      } as PortfolioItem;
    });

    // PINs go to verified admins only, and admin responses must never be cached publicly.
    const isAdmin = await isAdminRequest(request);
    // A creative's own unpublished drafts (or items they've kept off the
    // company portfolio) are only visible to admins or via the dedicated
    // /api/creatives/me/portfolio endpoint — never through this general list.
    const visibleItems = isAdmin
      ? portfolioItems
      : portfolioItems.filter((item) => item.published !== false && item.showOnCompanyPortfolio !== false);

    visibleItems.sort((a, b) => (a.featured === b.featured ? 0 : a.featured ? -1 : 1));
    console.log(`GET /api/portfolio: Returning ${visibleItems.length} items`);

    return NextResponse.json(visibleItems.map((item) => withPinAccess(item, isAdmin)), {
      headers: {
        'Cache-Control': isAdmin ? 'private, no-store' : 'public, max-age=60, stale-while-revalidate=300',
      },
    });
  } catch (error: any) {
    console.error('GET /api/portfolio: Error fetching portfolio items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch portfolio items', debug: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!adminAuth || !adminDb) {
      console.error('POST /api/portfolio: Firebase Admin not initialized');
      return NextResponse.json({ error: 'Service temporarily unavailable' }, { status: 503 });
    }

    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Authorization header required' }, { status: 401 });
    }

    const token = authHeader.split('Bearer ')[1];
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(token);
    } catch (error) {
      console.error('POST /api/portfolio: Token verification failed:', error);
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }

    const userDoc = await adminDb.collection('users').doc(decodedToken.uid).get();
    const userData = userDoc.data();
    const isAdmin = userData?.role === 'admin';
    // Non-admins may still create a portfolio item if they're an active
    // creative — it's just always attributed to (and only editable by) them.
    const creativeProfile = isAdmin ? null : await getCreativeByUid(decodedToken.uid);
    if (!isAdmin && !creativeProfile?.active) {
      return NextResponse.json({ error: 'Admin or creative access required' }, { status: 403 });
    }

    const formData = await request.formData();
    const title = formData.get('title') as string;
    const type = formData.get('type') as 'photography' | 'videography';
    const category = formData.get('category') as string;
    const tags = formData.get('tags') as string;
    const caption = formData.get('caption') as string;
    const location = formData.get('location') as string;
    const brief = formData.get('brief') as string;
    const clientName = formData.get('clientName') as string;
    const featured = formData.get('featured') === 'true';
    const clientId = formData.get('clientId') as string | null;
    const pin = formData.get('pin') as string;
    const downloadPin = formData.get('downloadPin') as string;
    const files = formData.getAll('files') as File[];
    const thumbnail = formData.get('thumbnail') as File | null;
    const videoUrl = formData.get('videoUrl') as string | null;
    const thumbnailUrl = formData.get('imageUrls') as string | null;
    // Creative-ecosystem fields — meaningless to legacy admin uploads, so
    // all three are optional and default to the pre-existing behavior.
    const driveUrl = (formData.get('driveUrl') as string | null)?.trim() || null;
    const date = (formData.get('date') as string | null)?.trim() || null;
    const published = formData.has('published') ? formData.get('published') === 'true' : true;
    const showOnCompanyPortfolio = formData.has('showOnCompanyPortfolio')
      ? formData.get('showOnCompanyPortfolio') === 'true'
      : true;

    if (!title?.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }
    if (!type) {
      return NextResponse.json({ error: 'Type is required' }, { status: 400 });
    }
    if (!category) {
      return NextResponse.json({ error: 'Category is required' }, { status: 400 });
    }

    // PIN validation — client-delivery galleries need one, but a creative
    // publishing a portfolio piece (not a client download) shouldn't have to
    // think about it, so we generate one silently when it's left blank.
    const finalPin = pin || downloadPin || crypto.randomBytes(3).toString('hex');

    if (type === 'photography' && (!files || files.length === 0)) {
      return NextResponse.json({ error: 'At least one image is required for photography' }, { status: 400 });
    }

    // Kept under the host's serverless function body-size ceiling (~4.5MB
    // total per request) so an oversized upload fails here with a clear
    // message instead of being rejected upstream with an opaque, non-JSON
    // error that just looked like the upload silently did nothing.
    const MAX_FILE_SIZE = 4 * 1024 * 1024;
    const oversizedFile = [...files, thumbnail].find((f): f is File => !!f && f.size > MAX_FILE_SIZE);
    if (oversizedFile) {
      return NextResponse.json({
        error: `"${oversizedFile.name}" is ${(oversizedFile.size / 1024 / 1024).toFixed(1)}MB — please use photos under 4MB each.`,
      }, { status: 400 });
    }
    const totalSize = files.reduce((sum, f) => sum + f.size, 0) + (thumbnail?.size || 0);
    if (totalSize > MAX_FILE_SIZE) {
      return NextResponse.json({
        error: `These photos total ${(totalSize / 1024 / 1024).toFixed(1)}MB — please upload 4MB or less at a time (try fewer photos per upload).`,
      }, { status: 400 });
    }


    // NEW: Validate YouTube URL for videography
    if (type === 'videography' && !videoUrl) {
      return NextResponse.json({ error: 'YouTube URL is required for videography' }, { status: 400 });
    }
    
    if (type === 'videography' && videoUrl && !extractYouTubeId(videoUrl)) {
      return NextResponse.json({ error: 'Invalid YouTube URL' }, { status: 400 });
    }

    const imageUrls: string[] = [];
    let finalVideoUrl: string | null = null;

    // Process images for photography
    if (type === 'photography' && files && files.length > 0) {
      console.log(`POST /api/portfolio: Processing ${files.length} image files for photography`);
      for (const file of files) {
        if (file.size === 0) {
          console.warn('POST /api/portfolio: Skipping empty file');
          continue;
        }
        if (!file.type.startsWith('image/')) {
          console.warn(`POST /api/portfolio: Skipping non-image file: ${file.name}`);
          continue;
        }
        console.log(`POST /api/portfolio: Uploading image - Name: ${file.name}, Type: ${file.type}, Size: ${file.size}`);
        const result = await uploadToImageKit(file, file.name, '/brain-works-studio');
        imageUrls.push(result.url);
        console.log(`POST /api/portfolio: Stored image in imageUrls: ${result.url}`);
      }
    }

    // Process YouTube video for videography
    if (type === 'videography' && videoUrl) {
      const videoId = extractYouTubeId(videoUrl);
      if (videoId) {
        // Convert to embed URL
        finalVideoUrl = `https://www.youtube.com/embed/${videoId}`;
        console.log(`POST /api/portfolio: Using YouTube embed URL: ${finalVideoUrl}`);
        
        // Handle thumbnail
        if (thumbnail && thumbnail.size > 0) {
          // Custom thumbnail uploaded
          console.log(`POST /api/portfolio: Uploading custom thumbnail`);
          const thumbnailResult = await uploadToImageKit(thumbnail, `${title || 'thumbnail'}-${Date.now()}.jpg`, '/brain-works-studio/thumbnails');
          imageUrls.push(thumbnailResult.url);
          console.log(`POST /api/portfolio: Stored custom thumbnail: ${thumbnailResult.url}`);
        } else if (thumbnailUrl) {
          // Use provided YouTube thumbnail
          imageUrls.push(thumbnailUrl);
          console.log(`POST /api/portfolio: Using provided YouTube thumbnail: ${thumbnailUrl}`);
        } else {
          // Use YouTube auto-thumbnail
          const autoThumbnail = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
          imageUrls.push(autoThumbnail);
          console.log(`POST /api/portfolio: Using YouTube auto-thumbnail: ${autoThumbnail}`);
        }
      }
    }

    const portfolioItem = {
      title: title.trim(),
      type,
      category,
      tags: tags ? tags.split(',').map(t => t.trim()).filter(t => t) : [],
      imageUrls,
      videoUrl: finalVideoUrl,
      caption: caption?.trim() || null,
      location: location?.trim() || null,
      brief: brief?.trim() || null,
      clientName: clientName?.trim() || null,
      featured: Boolean(featured),
      pin: finalPin.trim(),
      downloadPin: finalPin.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: decodedToken.uid,
      clientId: clientId || null,
      driveUrl,
      date,
      published,
      showOnCompanyPortfolio,
    };

    console.log('POST /api/portfolio: Creating portfolio item:', {
      title: portfolioItem.title,
      type: portfolioItem.type,
      category: portfolioItem.category,
      imageCount: portfolioItem.imageUrls.length,
      hasVideo: !!portfolioItem.videoUrl,
      videoUrl: portfolioItem.videoUrl,
    });

    const docRef = await adminDb.collection('portfolio').add(portfolioItem);
    const createdDoc = await docRef.get();
    const createdData = createdDoc.data();
    const createdItem = {
      id: createdDoc.id,
      ...createdData,
      createdAt: createdData?.createdAt || new Date().toISOString(),
      updatedAt: createdData?.updatedAt || new Date().toISOString(),
    };

    console.log('POST /api/portfolio: Portfolio item created successfully:', createdDoc.id);
    return NextResponse.json(createdItem, { status: 201 });
  } catch (error: any) {
    console.error('POST /api/portfolio: Error creating portfolio item:', error);
    return NextResponse.json(
      { error: 'Failed to create portfolio item', debug: error.message },
      { status: 500 }
    );
  }
}