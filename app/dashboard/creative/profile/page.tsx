'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useCreativeDashboard } from '../creative-dashboard-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Camera, Loader2 } from 'lucide-react';

export default function CreativeProfilePage() {
  const { firebaseUser } = useAuth();
  const { profile, refresh } = useCreativeDashboard();

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [title, setTitle] = useState(profile?.title || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [specialisation, setSpecialisation] = useState(profile?.specialisation || '');
  const [skills, setSkills] = useState((profile?.skills || []).join(', '));
  const [yearsExperience, setYearsExperience] = useState(profile?.yearsExperience?.toString() || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [slug, setSlug] = useState(profile?.slug || '');
  const [profilePublished, setProfilePublished] = useState(profile?.profilePublished || false);
  const [profileImageUrl, setProfileImageUrl] = useState(profile?.profileImageUrl || '');
  const [coverImageUrl, setCoverImageUrl] = useState(profile?.coverImageUrl || '');

  const [uploadingProfile, setUploadingProfile] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  // Shown right next to each photo control — a shared message at the bottom
  // of a long form is easy to miss, which is why a failed upload used to just
  // look like the picture silently didn't change.
  const [profileImageError, setProfileImageError] = useState<string | null>(null);
  const [coverImageError, setCoverImageError] = useState<string | null>(null);

  const profileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  if (!profile) return null;

  const uploadImage = async (file: File, kind: 'profile' | 'cover') => {
    if (!firebaseUser) return;
    const setUploading = kind === 'profile' ? setUploadingProfile : setUploadingCover;
    const setError = kind === 'profile' ? setProfileImageError : setCoverImageError;
    setUploading(true);
    setError(null);
    try {
      const token = await firebaseUser.getIdToken();
      const formData = new FormData();
      formData.append('file', file);
      formData.append('fileName', `${kind}-${profile.uid}-${Date.now()}.jpg`);
      formData.append('folder', `/brain-works-studio/creatives/${profile.uid}`);
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      // A request rejected by the host before it reaches our code (e.g. a
      // file too large for the server to accept at all) comes back as a
      // plain error page, not JSON — parse defensively so that still ends
      // up as a readable message instead of a silent failure.
      let data: any = {};
      try {
        data = await res.json();
      } catch {
        // not JSON — fall through to the status-based message below
      }
      if (!res.ok) {
        throw new Error(
          data?.error ||
            (res.status === 413
              ? 'That photo is too large — please use one under 4MB.'
              : `Upload failed (error ${res.status}). Please try again.`)
        );
      }
      if (kind === 'profile') setProfileImageUrl(data.url);
      else setCoverImageUrl(data.url);
    } catch (err: any) {
      setError(err.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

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
        body: JSON.stringify({
          displayName,
          title,
          bio,
          specialisation,
          skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
          yearsExperience: yearsExperience ? Number(yearsExperience) : null,
          location,
          slug,
          profilePublished,
          profileImageUrl,
          coverImageUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save profile');
      await refresh();
      setMessage({ type: 'success', text: 'Profile saved.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message || 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-1">Profile</h1>
      <p className="text-gray-600 mb-6">This is what clients and visitors see on your public portfolio page.</p>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Cover + profile image */}
        <Card>
          <CardContent className="p-0">
            <div
              className="relative h-40 sm:h-52 bg-navy-900 rounded-t-lg overflow-hidden bg-cover bg-center"
              style={coverImageUrl ? { backgroundImage: `url(${coverImageUrl})` } : undefined}
            >
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                disabled={uploadingCover}
                className="absolute bottom-3 right-3 bg-white/90 hover:bg-white text-navy-900 text-xs font-medium px-3 py-1.5 rounded-md flex items-center gap-1.5"
              >
                {uploadingCover ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                {coverImageUrl ? 'Change cover' : 'Add cover photo'}
              </button>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], 'cover')}
              />
            </div>
            <div className="px-6 pb-6">
              {coverImageError && <p className="pt-2 text-xs font-medium text-red-600">{coverImageError}</p>}
              <div className="-mt-10 flex items-end gap-4">
                <div
                  className="relative h-20 w-20 rounded-full border-4 border-white bg-gray-200 bg-cover bg-center shrink-0"
                  style={profileImageUrl ? { backgroundImage: `url(${profileImageUrl})` } : undefined}
                >
                  <button
                    type="button"
                    onClick={() => profileInputRef.current?.click()}
                    disabled={uploadingProfile}
                    className="absolute -bottom-1 -right-1 bg-gold-600 hover:bg-gold-700 text-white rounded-full p-1.5"
                  >
                    {uploadingProfile ? <Loader2 className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
                  </button>
                  <input
                    ref={profileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], 'profile')}
                  />
                </div>
                <p className="text-sm text-gray-500 pb-1">Square photos work best for your profile picture.</p>
              </div>
              {profileImageError && <p className="mt-2 text-xs font-medium text-red-600">{profileImageError}</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg text-navy-900">About you</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="displayName">Full name</Label>
                <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Wedding Photographer"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bio">Bio</Label>
              <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} rows={5} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="specialisation">Specialisation</Label>
                <Input
                  id="specialisation"
                  value={specialisation}
                  onChange={(e) => setSpecialisation(e.target.value)}
                  placeholder="e.g. Photography, Videography"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="yearsExperience">Years of experience</Label>
                <Input
                  id="yearsExperience"
                  type="number"
                  min={0}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="skills">Skills (comma-separated)</Label>
              <Input
                id="skills"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="Portraiture, Lighting, Editing"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="location">Location</Label>
              <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Accra, Ghana" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="slug">Profile URL</Label>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span className="whitespace-nowrap shrink-0">/creatives/</span>
                <Input id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="flex-1 min-w-0" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-5 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-navy-900">Publish public profile</p>
              <p className="text-sm text-gray-500">
                When on, your profile and published projects appear at /creatives/{slug || profile.slug}.
              </p>
            </div>
            <Switch checked={profilePublished} onCheckedChange={setProfilePublished} />
          </CardContent>
        </Card>

        {message && (
          <p className={`text-sm ${message.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>{message.text}</p>
        )}

        <Button type="submit" disabled={saving} className="bg-gold-600 hover:bg-gold-700 text-white">
          {saving ? 'Saving...' : 'Save profile'}
        </Button>
      </form>
    </div>
  );
}
