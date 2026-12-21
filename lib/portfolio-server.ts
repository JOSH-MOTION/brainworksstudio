import { adminDb } from '@/lib/firebase-admin';
import { PortfolioItem } from '@/types';
import { getCreativeDisplayMap } from '@/lib/creatives-server';

function mapPortfolioDoc(id: string, data: FirebaseFirestore.DocumentData): PortfolioItem {
  return {
    id,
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
    // Public pages only need to know a PIN exists — never the PIN itself.
    hasPin: !!(data.pin || data.downloadPin),
    published: data.published !== false,
    showOnCompanyPortfolio: data.showOnCompanyPortfolio !== false,
    driveUrl: data.driveUrl ?? null,
    date: data.date ?? null,
  } as PortfolioItem;
}

/**
 * Attaches {uid, displayName, slug} to every item whose createdBy matches a
 * real creative profile, so cards can credit + link them without a second
 * client-side round trip. Items created by an admin (no matching creative
 * doc) simply keep creative: null.
 */
async function withCreativeAttribution(items: PortfolioItem[]): Promise<PortfolioItem[]> {
  const creativeMap = await getCreativeDisplayMap(items.map((item) => item.createdBy));
  return items.map((item) => ({ ...item, creative: creativeMap.get(item.createdBy) ?? null }));
}

/**
 * Server-only fetch of portfolio items directly from Firestore.
 * Used by the Portfolio page (Server Component) so real content is present
 * in the initial HTML for search engines, instead of relying on a client-side
 * fetch that only resolves after JavaScript runs in the browser.
 *
 * Only items eligible for the company portfolio are returned here — a
 * creative's own unpublished drafts, or projects they've opted out of the
 * company portfolio, never reach this path. Legacy admin-created documents
 * have neither field set, which mapPortfolioDoc defaults to "yes" for both,
 * preserving today's behavior for all existing items.
 */
export async function getPortfolioItems(): Promise<PortfolioItem[]> {
  if (!adminDb) {
    console.error('getPortfolioItems: Firebase Admin not initialized');
    return [];
  }

  try {
    const snapshot = await adminDb.collection('portfolio').orderBy('createdAt', 'desc').get();
    let items = snapshot.docs.map((doc) => mapPortfolioDoc(doc.id, doc.data()));
    items = items.filter((item) => item.published !== false && item.showOnCompanyPortfolio !== false);
    items.sort((a, b) => (a.featured === b.featured ? 0 : a.featured ? -1 : 1));
    return await withCreativeAttribution(items);
  } catch (error) {
    console.error('getPortfolioItems: Error fetching portfolio items:', error);
    return [];
  }
}

/**
 * A single creative's own projects, for their public profile page and their
 * dashboard. publishedOnly=true (the public-page case) hides drafts; the
 * dashboard passes false so creatives can see and manage everything of theirs.
 * Unlike getPortfolioItems, this ignores showOnCompanyPortfolio — a project
 * opted out of the company portfolio still belongs on the creative's own page.
 */
export async function getPortfolioItemsByCreative(uid: string, publishedOnly: boolean): Promise<PortfolioItem[]> {
  if (!adminDb) return [];
  try {
    const snapshot = await adminDb.collection('portfolio').where('createdBy', '==', uid).get();
    let items = snapshot.docs.map((doc) => mapPortfolioDoc(doc.id, doc.data()));
    if (publishedOnly) items = items.filter((item) => item.published !== false);
    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return items;
  } catch (error) {
    console.error('getPortfolioItemsByCreative: Error fetching items:', error);
    return [];
  }
}

export async function getPortfolioItemById(id: string): Promise<PortfolioItem | null> {
  if (!adminDb) {
    console.error('getPortfolioItemById: Firebase Admin not initialized');
    return null;
  }

  try {
    const doc = await adminDb.collection('portfolio').doc(id).get();
    if (!doc.exists) return null;
    const [item] = await withCreativeAttribution([mapPortfolioDoc(doc.id, doc.data()!)]);
    return item;
  } catch (error) {
    console.error('getPortfolioItemById: Error fetching portfolio item:', error);
    return null;
  }
}
