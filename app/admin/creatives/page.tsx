'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  AlertCircle,
  RefreshCw,
  UserCircle2,
  Mail,
  Send,
  Ban,
  RotateCcw,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { CreativeProfile, CreativeInvitation } from '@/types';

export default function AdminCreativesPage() {
  const { user, isAdmin, loading: authLoading, firebaseUser } = useAuth();
  const router = useRouter();

  const [creatives, setCreatives] = useState<CreativeProfile[]>([]);
  const [invitations, setInvitations] = useState<CreativeInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteSending, setInviteSending] = useState(false);
  const [inviteMessage, setInviteMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      router.push('/auth/login');
    }
  }, [user, isAdmin, authLoading, router]);

  const fetchAll = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const token = await firebaseUser.getIdToken();
      const [creativesRes, invitesRes] = await Promise.all([
        fetch('/api/admin/creatives', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/creative-invitations', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (!creativesRes.ok || !invitesRes.ok) {
        throw new Error('Failed to load creatives or invitations');
      }
      setCreatives(await creativesRes.json());
      setInvitations(await invitesRes.json());
    } catch (err: any) {
      setError(err.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    if (user && isAdmin && firebaseUser && !authLoading) {
      fetchAll();
    }
  }, [user, isAdmin, firebaseUser, authLoading, fetchAll]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setInviteSending(true);
    setInviteMessage(null);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/admin/creative-invitations', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send invitation');
      setInviteMessage({ type: 'success', text: `Invitation sent to ${inviteEmail}.` });
      setInviteEmail('');
      await fetchAll();
    } catch (err: any) {
      setInviteMessage({ type: 'error', text: err.message || 'Failed to send invitation' });
    } finally {
      setInviteSending(false);
    }
  };

  const resendInvitation = async (id: string) => {
    if (!firebaseUser) return;
    setActionLoading(id);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(`/api/admin/creative-invitations/${id}/resend`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to resend invitation');
      await fetchAll();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const revokeInvitation = async (id: string) => {
    if (!firebaseUser || !confirm('Revoke this invitation? The link will stop working.')) return;
    setActionLoading(id);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(`/api/admin/creative-invitations/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to revoke invitation');
      await fetchAll();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const toggleActive = async (uid: string, nextActive: boolean) => {
    if (!firebaseUser) return;
    setActionLoading(uid);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(`/api/admin/creatives/${uid}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: nextActive }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to update creative');
      await fetchAll();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const pendingInvitations = invitations.filter((inv) => inv.status === 'pending');
  const pastInvitations = invitations.filter((inv) => inv.status !== 'pending');

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-gold-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading creatives...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) return null;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-navy-900">Creatives</h1>
          <p className="text-gray-600 mt-2">Invite creatives and manage who has access to the creative platform.</p>
        </div>
        <Button onClick={fetchAll} variant="outline" size="sm">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-md">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Invite form */}
      <Card className="mb-8 border-gold-200">
        <CardHeader>
          <CardTitle className="text-xl text-navy-900 flex items-center gap-2">
            <Mail className="h-5 w-5 text-gold-600" />
            Invite a Creative
          </CardTitle>
          <p className="text-sm text-gray-600">
            Only the official company email address of someone who should have access. They&apos;ll receive a secure
            link to set up their own account.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
            <div className="flex-1 w-full space-y-1.5">
              <Label htmlFor="inviteEmail">Official email address</Label>
              <Input
                id="inviteEmail"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@brainworksstudioafrica.com"
                className="border-gold-300 focus:border-gold-500 focus:ring-gold-500"
              />
            </div>
            <Button type="submit" disabled={inviteSending} className="bg-gold-600 hover:bg-gold-700 text-white">
              <Send className="h-4 w-4 mr-2" />
              {inviteSending ? 'Sending...' : 'Send Invitation'}
            </Button>
          </form>
          {inviteMessage && (
            <p className={`mt-3 text-sm ${inviteMessage.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>
              {inviteMessage.text}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Pending invitations */}
      {pendingInvitations.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-navy-900 mb-3">Pending Invitations ({pendingInvitations.length})</h2>
          <div className="space-y-3">
            {pendingInvitations.map((inv) => (
              <Card key={inv.id}>
                <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <p className="font-medium text-navy-900">{inv.email}</p>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <Clock className="h-3 w-3" />
                      Invited {new Date(inv.createdAt).toLocaleDateString()} · Expires {new Date(inv.expiresAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actionLoading === inv.id}
                      onClick={() => resendInvitation(inv.id)}
                    >
                      <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                      Resend
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      disabled={actionLoading === inv.id}
                      onClick={() => revokeInvitation(inv.id)}
                    >
                      <Ban className="h-3.5 w-3.5 mr-1.5" />
                      Revoke
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Registered creatives */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-navy-900 mb-3">Registered Creatives ({creatives.length})</h2>
        {creatives.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <UserCircle2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No creatives yet — invite someone above to get started.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {creatives.map((creative) => (
              <Card key={creative.uid}>
                <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {creative.profileImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={creative.profileImageUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-gold-100 flex items-center justify-center">
                        <UserCircle2 className="h-6 w-6 text-gold-600" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium text-navy-900">{creative.displayName}</p>
                      <p className="text-xs text-gray-500">{creative.title || creative.email}</p>
                    </div>
                    <Badge className={creative.active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}>
                      {creative.active ? 'Active' : 'Deactivated'}
                    </Badge>
                    {!creative.profilePublished && (
                      <Badge className="bg-yellow-100 text-yellow-800">Profile not published</Badge>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {creative.profilePublished && (
                      <Link href={`/creatives/${creative.slug}`} target="_blank">
                        <Button size="sm" variant="outline">
                          <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                          View Profile
                        </Button>
                      </Link>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      className={creative.active ? 'border-red-200 text-red-600 hover:bg-red-50' : 'border-green-200 text-green-700 hover:bg-green-50'}
                      disabled={actionLoading === creative.uid}
                      onClick={() => toggleActive(creative.uid, !creative.active)}
                    >
                      {creative.active ? 'Deactivate' : 'Reactivate'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {pastInvitations.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-navy-900 mb-3">Invitation History</h2>
          <div className="space-y-2">
            {pastInvitations.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between text-sm text-gray-600 py-2 border-b border-gray-100">
                <span>{inv.email}</span>
                <Badge
                  className={
                    inv.status === 'accepted'
                      ? 'bg-green-100 text-green-800'
                      : inv.status === 'revoked'
                        ? 'bg-gray-200 text-gray-600'
                        : 'bg-yellow-100 text-yellow-800'
                  }
                >
                  {inv.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
