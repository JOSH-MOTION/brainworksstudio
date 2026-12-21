'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCreativeDashboard } from '../creative-dashboard-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Instagram, Facebook, Linkedin, Youtube, Globe, Music2 } from 'lucide-react';
import { CreativeSocialLinks } from '@/types';

const FIELDS: { key: keyof CreativeSocialLinks; label: string; icon: any; placeholder: string }[] = [
  { key: 'instagram', label: 'Instagram', icon: Instagram, placeholder: 'instagram.com/yourhandle' },
  { key: 'tiktok', label: 'TikTok', icon: Music2, placeholder: 'tiktok.com/@yourhandle' },
  { key: 'facebook', label: 'Facebook', icon: Facebook, placeholder: 'facebook.com/yourpage' },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, placeholder: 'linkedin.com/in/yourname' },
  { key: 'youtube', label: 'YouTube', icon: Youtube, placeholder: 'youtube.com/@yourchannel' },
  { key: 'website', label: 'Website', icon: Globe, placeholder: 'yourdomain.com' },
];

export default function CreativeSocialPage() {
  const { firebaseUser } = useAuth();
  const { profile, refresh } = useCreativeDashboard();
  const [values, setValues] = useState<CreativeSocialLinks>(profile?.socials || {});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!profile) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setSaving(true);
    setMessage(null);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/creatives/me', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ socials: values }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save social links');
      setValues(data.socials || {});
      await refresh();
      setMessage({ type: 'success', text: 'Social links saved.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to save social links' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-1">Social links</h1>
      <p className="text-gray-600 mb-6">
        Shown on your public profile so clients can find and follow your work elsewhere.
      </p>

      <form onSubmit={handleSave}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-navy-900">Your links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {FIELDS.map(({ key, label, icon: Icon, placeholder }) => (
              <div key={key} className="space-y-1.5">
                <Label htmlFor={key} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-gray-500" />
                  {label}
                </Label>
                <Input
                  id={key}
                  value={values[key] || ''}
                  onChange={(e) => setValues((prev) => ({ ...prev, [key]: e.target.value }))}
                  placeholder={placeholder}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {message && (
          <p className={`text-sm mt-4 ${message.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>
            {message.text}
          </p>
        )}

        <Button type="submit" disabled={saving} className="mt-6 bg-gold-600 hover:bg-gold-700 text-white">
          {saving ? 'Saving...' : 'Save links'}
        </Button>
      </form>
    </div>
  );
}
