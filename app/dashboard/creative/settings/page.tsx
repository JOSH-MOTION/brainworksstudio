'use client';

import { useState } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
} from 'firebase/auth';
import { useAuth } from '@/hooks/useAuth';
import { useCreativeDashboard } from '../creative-dashboard-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function CreativeSettingsPage() {
  const { firebaseUser, signOut } = useAuth();
  const { profile, refresh } = useCreativeDashboard();

  const [displayEmail, setDisplayEmail] = useState(profile?.email || '');
  const [savingEmail, setSavingEmail] = useState(false);
  const [emailMessage, setEmailMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailMessage(null);
    if (!firebaseUser) return;

    setSavingEmail(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/creatives/me', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: displayEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update email');
      await refresh();
      setEmailMessage({ type: 'success', text: 'Display email updated.' });
    } catch (err: any) {
      setEmailMessage({ type: 'error', text: err.message || 'Failed to update email' });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (!firebaseUser?.email) return;

    setSaving(true);
    try {
      const credential = EmailAuthProvider.credential(firebaseUser.email, currentPassword);
      await reauthenticateWithCredential(firebaseUser, credential);
      await updatePassword(firebaseUser, newPassword);
      setMessage({ type: 'success', text: 'Password updated.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMessage({
        type: 'error',
        text:
          err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
            ? 'Current password is incorrect.'
            : err.message || 'Failed to update password',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-1">Settings</h1>
        <p className="text-gray-600">Manage your account.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-navy-900">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1 text-sm">
            <p className="text-gray-500">Login email</p>
            <p className="text-navy-900 font-medium">{firebaseUser?.email}</p>
            <p className="text-xs text-gray-400">Used to sign in — contact an admin to change this.</p>
          </div>
          <form onSubmit={handleSaveEmail} className="space-y-1.5 pt-3 border-t border-gray-100">
            <Label htmlFor="displayEmail">Display email</Label>
            <p className="text-xs text-gray-500 mb-1.5">
              Shown to clients instead of your login email — e.g. a general contact address.
            </p>
            <div className="flex gap-2">
              <Input
                id="displayEmail"
                type="email"
                value={displayEmail}
                onChange={(e) => setDisplayEmail(e.target.value)}
                className="flex-1 min-w-0"
              />
              <Button type="submit" disabled={savingEmail} className="bg-gold-600 hover:bg-gold-700 text-white shrink-0">
                {savingEmail ? 'Saving...' : 'Save'}
              </Button>
            </div>
            {emailMessage && (
              <p className={`text-sm ${emailMessage.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>
                {emailMessage.text}
              </p>
            )}
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-navy-900">Change password</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="currentPassword">Current password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="newPassword">New password</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword">Confirm new password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
            {message && (
              <p className={`text-sm ${message.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>
                {message.text}
              </p>
            )}
            <Button type="submit" disabled={saving} className="bg-gold-600 hover:bg-gold-700 text-white">
              {saving ? 'Updating...' : 'Update password'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-5 flex items-center justify-between">
          <div>
            <p className="font-medium text-navy-900">Sign out</p>
            <p className="text-sm text-gray-500">End your session on this device.</p>
          </div>
          <Button variant="outline" onClick={signOut}>
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
