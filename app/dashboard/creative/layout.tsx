'use client';

import { ReactNode, useEffect, useState, useCallback } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { CreativeProfile } from '@/types';
import { CreativeDashboardContext } from './creative-dashboard-context';
import {
  LayoutGrid,
  UserCircle2,
  Link2,
  Images,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard/creative', label: 'Overview', icon: LayoutGrid, exact: true },
  { href: '/dashboard/creative/profile', label: 'Profile', icon: UserCircle2 },
  { href: '/dashboard/creative/social', label: 'Social Links', icon: Link2 },
  { href: '/dashboard/creative/portfolio', label: 'Portfolio', icon: Images },
  { href: '/dashboard/creative/settings', label: 'Settings', icon: Settings },
];

export default function CreativeDashboardLayout({ children }: { children: ReactNode }) {
  const { user, firebaseUser, loading: authLoading, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [profile, setProfile] = useState<CreativeProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notACreative, setNotACreative] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const fetchProfile = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/creatives/me', { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 404) {
        setNotACreative(true);
        return;
      }
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to load your creative profile');
      setProfile(await res.json());
    } catch (err: any) {
      setError(err.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (authLoading) return;
    if (!user || !firebaseUser) {
      router.replace('/auth/login');
      return;
    }
    fetchProfile();
  }, [user, firebaseUser, authLoading, router, fetchProfile]);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gold-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (notACreative) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold text-navy-900 mb-3">This area is for creatives</h1>
          <p className="text-gray-600 mb-6">
            Your account doesn&apos;t have access to the creative dashboard. If you believe this is a mistake,
            contact Brain Works Studio Africa.
          </p>
          <Link href="/" className="text-gold-600 hover:text-gold-700 font-medium">
            Return home
          </Link>
        </div>
      </div>
    );
  }

  if (profile && !profile.active) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold text-navy-900 mb-3">Account deactivated</h1>
          <p className="text-gray-600 mb-6">
            Your creative account has been deactivated. Contact Brain Works Studio Africa if you believe this is
            an error.
          </p>
          <button onClick={signOut} className="text-gold-600 hover:text-gold-700 font-medium">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold text-navy-900 mb-3">Something went wrong</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <button onClick={fetchProfile} className="text-gold-600 hover:text-gold-700 font-medium">
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <CreativeDashboardContext.Provider value={{ profile, loading, error, refresh: fetchProfile }}>
      <div className="min-h-screen bg-gray-50">
        {/* Top bar (mobile) */}
        <header className="lg:hidden sticky top-0 z-40 bg-navy-900 text-white flex items-center justify-between px-4 h-14">
          <Link href="/dashboard/creative" className="flex items-center gap-2">
            <Image src="/newlogo.png" alt="Brain Works Studio Africa" width={28} height={28} />
            <span className="text-sm font-semibold">Creative Studio</span>
          </Link>
          <button
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation"
            className="p-2"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileNavOpen && (
          <nav className="lg:hidden bg-navy-900 text-white px-2 pb-3">
            {navItems.map((item) => {
              const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm ${
                    active ? 'bg-gold-600 text-white' : 'text-gray-200 hover:bg-navy-800'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            {profile?.profilePublished && (
              <Link
                href={`/creatives/${profile.slug}`}
                target="_blank"
                className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-gray-200 hover:bg-navy-800"
              >
                <ExternalLink className="h-4 w-4" />
                View public profile
              </Link>
            )}
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-gray-200 hover:bg-navy-800"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </nav>
        )}

        <div className="lg:flex">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:min-h-screen bg-navy-900 text-white px-4 py-6">
            <Link href="/dashboard/creative" className="flex items-center gap-2 px-2 mb-8">
              <Image src="/newlogo.png" alt="Brain Works Studio Africa" width={32} height={32} />
              <span className="font-semibold text-sm leading-tight">
                Creative Studio
                <br />
                <span className="text-gray-400 font-normal">{profile?.displayName}</span>
              </span>
            </Link>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const active = item.exact ? pathname === item.href : pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                      active ? 'bg-gold-600 text-white' : 'text-gray-300 hover:bg-navy-800 hover:text-white'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="space-y-1 pt-4 mt-4 border-t border-navy-800">
              {profile?.profilePublished && (
                <Link
                  href={`/creatives/${profile.slug}`}
                  target="_blank"
                  className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-gray-300 hover:bg-navy-800 hover:text-white"
                >
                  <ExternalLink className="h-4 w-4" />
                  View public profile
                </Link>
              )}
              <button
                onClick={signOut}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-gray-300 hover:bg-navy-800 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </CreativeDashboardContext.Provider>
  );
}
