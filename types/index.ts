// types/index.ts
import { LucideIcon } from 'lucide-react';

export type SocialPlatform = 'Instagram' | 'Twitter' | 'LinkedIn';

export interface SocialLink {
  platform: SocialPlatform;
  url: string;
}

export interface User {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  address?: string;
  location?: {
    lat: number;
    lng: number;
  };
  profileImageUrl?: string;
  role: 'user' | 'admin' | 'photographer' | 'ceo' | 'director' | 'cinematographer'; // Updated positions
  createdAt: Date;
  description?: string;
  socials?: SocialLink[];
  /**
   * Free-text title shown alongside this person's name on things like
   * invitation emails (e.g. "CEO"). Kept separate from `role`, which
   * gates admin access — never repurpose `role` for a display title.
   */
  jobTitle?: string;
}

export interface Booking {
  bookingId: string;
  userId: string;
  serviceCategory: 'Event' | 'Portrait' | 'Product' | 'Commercial' | 'Wedding';
  startDateTime: Date;
  endDateTime: Date;
  location: {
    address: string;
    lat?: number;
    lng?: number;
  };
  attachments: string[];
  additionalNotes?: string;
  status: 'pending' | 'accepted' | 'rejected';
  adminNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface TeamMember {
  id: string;
  displayName: string;
  role: string;
  description: string;
  profileImageUrl: string;
  socials: { platform: SocialPlatform; url: string; icon: LucideIcon }[]; // Use LucideIcon instead of React.ComponentType
}

export interface PortfolioItem {
  id: string;
  title: string;
  type: 'photography' | 'videography';
  category: string;
  tags: string[];
  imageUrls: string[];
  videoUrl: string | null;
  caption: string | null;
  location: string | null;
  brief: string | null;
  clientName: string | null;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  clientId: string | null;
  pin?: string; // only present for admins — see lib/portfolio-access.ts
  hasPin?: boolean;
  // Creative-ecosystem fields. Legacy admin-created documents never set these,
  // so every read path treats a missing value as the pre-existing default
  // (published, and eligible for the company portfolio) — see
  // lib/portfolio-server.ts for the exact fallback logic.
  published?: boolean;
  showOnCompanyPortfolio?: boolean;
  driveUrl?: string | null;
  date?: string | null; // project date, distinct from createdAt (when it was uploaded)
  // Denormalized at read time (not stored) so cards can credit + link the
  // creative without a second round-trip per item.
  creative?: { uid: string; displayName: string; slug: string } | null;
}

export type SocialPlatformKey = 'instagram' | 'tiktok' | 'facebook' | 'linkedin' | 'youtube' | 'website';

export type CreativeSocialLinks = Partial<Record<SocialPlatformKey, string>>;

// One doc per creative, keyed by Firebase Auth uid (creatives/{uid}). A user
// "is a creative" iff this document exists for their uid — role on `users`
// stays limited to 'user' | 'admin' for the existing admin-gating logic.
export interface CreativeProfile {
  uid: string;
  slug: string;
  displayName: string;
  title: string;
  bio: string;
  specialisation: string;
  skills: string[];
  yearsExperience: number | null;
  location: string | null;
  profileImageUrl: string | null;
  coverImageUrl: string | null;
  email: string;
  socials: CreativeSocialLinks;
  active: boolean; // admin can deactivate without deleting
  profilePublished: boolean; // creative's own draft/publish control for their page
  createdAt: string;
  updatedAt: string;
}

export interface CreativeInvitation {
  id: string; // also the token used in the /invite/[token] link
  email: string;
  invitedBy: string; // admin uid
  invitedByName: string;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  createdAt: string;
  expiresAt: string;
  acceptedAt?: string | null;
  acceptedUid?: string | null;
}

export interface Client {
  id: string;
  displayName: string;
  email: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: Date;
}

// types/blog.ts
export interface BlogFaqItem {
  question: string;
  answer: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  author: {
    name: string;
    uid: string;
  };
  category: string;
  tags: string[];
  published: boolean;
  faq?: BlogFaqItem[];
  createdAt: Date;
  updatedAt: Date;
  views: number;
}

export interface RateCard {
  id: string;
  serviceType: 'photography' | 'videography' | 'both'; 
  category: string;
  serviceName: string;
  description: string;
  price: string;
  duration?: string;
  includes: string[];
  featured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}