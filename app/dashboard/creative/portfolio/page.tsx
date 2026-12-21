'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { PortfolioItem } from '@/types';
import { Plus, Pencil, Trash2, Film, Building2, AlertCircle } from 'lucide-react';

export default function CreativePortfolioListPage() {
  const { firebaseUser } = useAuth();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    if (!firebaseUser) return;
    setLoading(true);
    setError(null);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch('/api/creatives/me/portfolio', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to load portfolio');
      setItems(await res.json());
    } catch (err: any) {
      setError(err.message || 'Unexpected error');
    } finally {
      setLoading(false);
    }
  }, [firebaseUser]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleDelete = async (id: string) => {
    if (!firebaseUser || !confirm('Delete this project? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(`/api/portfolio/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to delete project');
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900">Portfolio</h1>
          <p className="text-gray-600 mt-1">Manage the projects on your public portfolio.</p>
        </div>
        <Link href="/dashboard/creative/portfolio/new">
          <Button className="bg-gold-600 hover:bg-gold-700 text-white">
            <Plus className="h-4 w-4 mr-1.5" />
            Add project
          </Button>
        </Link>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-2 text-red-600 bg-red-50 p-4 rounded-md text-sm">
          <AlertCircle className="h-5 w-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="text-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gold-600 mx-auto" />
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-gray-500 mb-4">You haven&apos;t added any projects yet.</p>
            <Link href="/dashboard/creative/portfolio/new">
              <Button className="bg-gold-600 hover:bg-gold-700 text-white">Add your first project</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="py-4 flex items-center gap-4">
                <div className="relative h-16 w-16 rounded-md overflow-hidden bg-gray-100 shrink-0">
                  {item.imageUrls?.[0] && (
                    <Image src={item.imageUrls[0]} alt={item.title} fill className="object-cover" />
                  )}
                  {item.type === 'videography' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Film className="h-5 w-5 text-white" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-navy-900 truncate">{item.title}</p>
                  <p className="text-sm text-gray-500">{item.category}</p>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    <Badge className={item.published !== false ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}>
                      {item.published !== false ? 'Published' : 'Draft'}
                    </Badge>
                    {item.showOnCompanyPortfolio !== false && (
                      <Badge className="bg-gold-100 text-gold-800 flex items-center gap-1">
                        <Building2 className="h-3 w-3" />
                        On company portfolio
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link href={`/dashboard/creative/portfolio/edit/${item.id}`}>
                    <Button size="sm" variant="outline">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50"
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
