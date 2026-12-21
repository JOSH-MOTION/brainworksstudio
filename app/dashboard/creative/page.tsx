'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useCreativeDashboard } from './creative-dashboard-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PortfolioItem } from '@/types';
import { Images, UserCircle2, Link2, Eye, EyeOff, ExternalLink } from 'lucide-react';

export default function CreativeOverviewPage() {
  const { profile } = useCreativeDashboard();
  const { firebaseUser } = useAuth();
  const searchParams = useSearchParams();
  const showWelcome = searchParams.get('welcome') === '1';

  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const res = await fetch('/api/creatives/me/portfolio', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) setItems(await res.json());
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [firebaseUser]);

  const published = items.filter((i) => i.published !== false);
  const onCompanyPortfolio = published.filter((i) => i.showOnCompanyPortfolio !== false);

  const profileIncomplete =
    !profile?.bio || !profile?.title || !profile?.profileImageUrl || profile?.skills?.length === 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {showWelcome && (
        <Card className="border-gold-300 bg-white">
          <CardContent className="py-5">
            <h2 className="font-semibold text-navy-900 mb-1">Welcome to Brain Works Studio Africa</h2>
            <p className="text-sm text-gray-700">
              Your account is active. Complete your profile and add your first project to go live on your public
              portfolio.
            </p>
          </CardContent>
        </Card>
      )}

      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">
          Welcome back, {profile?.displayName?.split(' ')[0]}
        </h1>
        <p className="text-gray-600 mt-1">
          {profile?.profilePublished
            ? 'Your public profile is live.'
            : 'Your public profile is not published yet — finish your profile to go live.'}
        </p>
      </div>

      {profileIncomplete && (
        <Card className="border-gold-200">
          <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm text-navy-900">Your profile is missing some details that help clients find you.</p>
            <Link href="/dashboard/creative/profile">
              <Button size="sm" className="bg-gold-600 hover:bg-gold-700 text-white">
                Complete profile
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="py-5">
            <p className="text-sm text-gray-500">Total projects</p>
            <p className="text-3xl font-bold text-navy-900 mt-1">{loading ? '—' : items.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <p className="text-sm text-gray-500">Published</p>
            <p className="text-3xl font-bold text-navy-900 mt-1">{loading ? '—' : published.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <p className="text-sm text-gray-500">On company portfolio</p>
            <p className="text-3xl font-bold text-navy-900 mt-1">{loading ? '—' : onCompanyPortfolio.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5">
            <p className="text-sm text-gray-500">Profile status</p>
            <p className="text-lg font-semibold text-navy-900 mt-1 flex items-center gap-1.5">
              {profile?.profilePublished ? (
                <>
                  <Eye className="h-4 w-4 text-green-600" /> Live
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 text-gray-400" /> Hidden
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link href="/dashboard/creative/profile">
          <Card className="hover:shadow-md transition-shadow h-full">
            <CardContent className="py-6 flex items-start gap-3">
              <UserCircle2 className="h-6 w-6 text-gold-600 shrink-0" />
              <div>
                <p className="font-semibold text-navy-900">Edit profile</p>
                <p className="text-sm text-gray-500 mt-0.5">Bio, title, skills, photos</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/creative/social">
          <Card className="hover:shadow-md transition-shadow h-full">
            <CardContent className="py-6 flex items-start gap-3">
              <Link2 className="h-6 w-6 text-gold-600 shrink-0" />
              <div>
                <p className="font-semibold text-navy-900">Social links</p>
                <p className="text-sm text-gray-500 mt-0.5">Instagram, YouTube, and more</p>
              </div>
            </CardContent>
          </Card>
        </Link>
        <Link href="/dashboard/creative/portfolio">
          <Card className="hover:shadow-md transition-shadow h-full">
            <CardContent className="py-6 flex items-start gap-3">
              <Images className="h-6 w-6 text-gold-600 shrink-0" />
              <div>
                <p className="font-semibold text-navy-900">Manage portfolio</p>
                <p className="text-sm text-gray-500 mt-0.5">Add and publish your work</p>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {profile?.profilePublished && (
        <Link
          href={`/creatives/${profile.slug}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 text-sm text-gold-600 hover:text-gold-700 font-medium"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View your public profile
        </Link>
      )}
    </div>
  );
}
