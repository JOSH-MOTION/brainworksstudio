'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { PortfolioItem } from '@/types';
import { AlertCircle, Image as ImageIcon } from 'lucide-react';

const photographyCategories = [
  'Corporate', 'Event', 'Portrait', 'Fashion', 'Product', 'Travel & Landscape',
  'Documentary & Lifestyle', 'Creative/Artistic', 'Others',
];
const videographyCategories = [
  'Corporate', 'Event', 'Music Videos', 'Commercials & Adverts', 'Documentary',
  'Short Films / Creative Projects', 'Promotional', 'Social Media', 'Others',
];

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

interface Props {
  mode: 'new' | 'edit';
  initialItem?: PortfolioItem;
}

export default function PortfolioItemForm({ mode, initialItem }: Props) {
  const { firebaseUser } = useAuth();
  const router = useRouter();

  const [title, setTitle] = useState(initialItem?.title || '');
  const [type, setType] = useState<'photography' | 'videography'>(initialItem?.type || 'photography');
  const [category, setCategory] = useState(initialItem?.category || '');
  const [tags, setTags] = useState((initialItem?.tags || []).join(', '));
  const [caption, setCaption] = useState(initialItem?.caption || '');
  const [clientName, setClientName] = useState(initialItem?.clientName || '');
  const [location, setLocation] = useState(initialItem?.location || '');
  const [brief, setBrief] = useState(initialItem?.brief || '');
  const [date, setDate] = useState(initialItem?.date || '');
  const [driveUrl, setDriveUrl] = useState(initialItem?.driveUrl || '');
  const [videoUrl, setVideoUrl] = useState(
    initialItem?.videoUrl ? initialItem.videoUrl.replace('/embed/', '/watch?v=') : ''
  );
  const [files, setFiles] = useState<FileList | null>(null);
  const [published, setPublished] = useState(initialItem?.published !== false);
  const [showOnCompanyPortfolio, setShowOnCompanyPortfolio] = useState(initialItem?.showOnCompanyPortfolio !== false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = type === 'photography' ? photographyCategories : videographyCategories;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    if (!title.trim() || !category) {
      setError('Title and category are required.');
      return;
    }
    if (type === 'photography' && mode === 'new' && (!files || files.length === 0)) {
      setError('Please upload at least one image.');
      return;
    }
    if (type === 'videography' && !videoUrl.trim()) {
      setError('Please provide a YouTube URL.');
      return;
    }
    if (type === 'videography' && videoUrl && !extractYouTubeId(videoUrl)) {
      setError('That doesn’t look like a valid YouTube URL.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = await firebaseUser.getIdToken();
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('type', type);
      formData.append('category', category);
      formData.append('tags', tags);
      formData.append('caption', caption);
      formData.append('clientName', clientName);
      formData.append('location', location);
      formData.append('brief', brief);
      formData.append('date', date);
      formData.append('driveUrl', driveUrl);
      formData.append('published', String(published));
      formData.append('showOnCompanyPortfolio', String(showOnCompanyPortfolio));

      if (type === 'photography' && files) {
        for (let i = 0; i < files.length; i++) formData.append('files', files[i]);
      }
      if (type === 'videography' && videoUrl) {
        const videoId = extractYouTubeId(videoUrl);
        formData.append('videoUrl', `https://www.youtube.com/embed/${videoId}`);
        if (mode === 'new') {
          formData.append('imageUrls', `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`);
        }
      }

      const url = mode === 'new' ? '/api/portfolio' : `/api/portfolio/${initialItem!.id}`;
      const method = mode === 'new' ? 'POST' : 'PUT';
      const res = await fetch(url, { method, headers: { Authorization: `Bearer ${token}` }, body: formData });
      // A request rejected by the host before it reaches our code (e.g. the
      // photos were too large for the server to accept at all) comes back
      // as a plain error page, not JSON — parse defensively so that still
      // ends up as a readable message instead of a silent failure.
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
              ? 'Those photos are too large for one upload — please use fewer or smaller images.'
              : `Failed to save project (error ${res.status}). Please try again.`)
        );
      }

      router.push('/dashboard/creative/portfolio');
    } catch (err: any) {
      setError(err.message || 'Failed to save project. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-navy-900">Project details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title">Title *</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="type">Type *</Label>
              <Select value={type} onValueChange={(v: 'photography' | 'videography') => { setType(v); setCategory(''); }}>
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="photography">Photography</SelectItem>
                  <SelectItem value="videography">Videography</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="category">Category *</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {/* Videographers just need a link — everything below is extra
              detail that only photographers tend to use. */}
          {type === 'photography' && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="caption">Caption</Label>
                <Textarea id="caption" value={caption} onChange={(e) => setCaption(e.target.value)} rows={3} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="brief">Brief</Label>
                <Textarea
                  id="brief"
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  rows={3}
                  placeholder="A short case-study paragraph about this project."
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="clientName">Client Name</Label>
                <Input
                  id="clientName"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Who this project was for"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="wedding, outdoor, portrait" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="driveUrl">Google Drive link (optional)</Label>
                <Input
                  id="driveUrl"
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-navy-900">{type === 'photography' ? 'Images' : 'Video'}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {type === 'photography' ? (
            <>
              {initialItem?.imageUrls && initialItem.imageUrls.length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Current images</p>
                  <div className="grid grid-cols-4 gap-2">
                    {initialItem.imageUrls.map((url, i) => (
                      <div key={i} className="relative aspect-square rounded-md overflow-hidden bg-gray-100">
                        <Image src={url} alt="" fill className="object-cover" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="relative border-2 border-dashed border-gold-200 rounded-lg p-6 hover:border-gold-400 transition-colors cursor-pointer bg-white">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setFiles(e.target.files)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="text-center">
                  <ImageIcon className="w-8 h-8 mx-auto mb-2 text-gold-600" />
                  <p className="text-sm text-navy-900">
                    {mode === 'edit' ? 'Add more images' : 'Click to upload images'}
                  </p>
                  {files && files.length > 0 && (
                    <p className="text-xs text-gray-500 mt-1">{files.length} selected</p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="videoUrl">YouTube link *</Label>
                <Input
                  id="videoUrl"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                <p className="text-xs text-gray-500">Paste the link — the thumbnail is pulled from YouTube automatically.</p>
              </div>
              {videoUrl && extractYouTubeId(videoUrl) && (
                <div className="aspect-video rounded-lg overflow-hidden">
                  <iframe
                    src={`https://www.youtube.com/embed/${extractYouTubeId(videoUrl)}`}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-navy-900">Published</p>
              <p className="text-sm text-gray-500">Visible on your public portfolio.</p>
            </div>
            <Switch checked={published} onCheckedChange={setPublished} />
          </div>
          <div className="flex items-center justify-between gap-4 pt-4 border-t border-gray-100">
            <div>
              <p className="font-medium text-navy-900">Show on Brain Works Portfolio</p>
              <p className="text-sm text-gray-500">
                Also feature this project on the main company portfolio, credited to you.
              </p>
            </div>
            <Switch checked={showOnCompanyPortfolio} onCheckedChange={setShowOnCompanyPortfolio} />
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-start gap-2 text-red-600 bg-red-50 p-3 rounded-md text-sm">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" disabled={loading} className="bg-gold-600 hover:bg-gold-700 text-white">
        {loading ? 'Saving...' : mode === 'new' ? 'Add project' : 'Save changes'}
      </Button>
    </form>
  );
}
