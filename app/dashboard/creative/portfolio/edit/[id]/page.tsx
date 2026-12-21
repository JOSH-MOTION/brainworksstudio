'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { PortfolioItem } from '@/types';
import PortfolioItemForm from '@/components/creative/PortfolioItemForm';

export default function EditPortfolioItemPage({ params }: { params: { id: string } }) {
  const { firebaseUser } = useAuth();
  const [item, setItem] = useState<PortfolioItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!firebaseUser) return;
      try {
        const token = await firebaseUser.getIdToken();
        const res = await fetch(`/api/portfolio/${params.id}`, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to load project');
        setItem(await res.json());
      } catch (err: any) {
        setError(err.message || 'Failed to load project');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [firebaseUser, params.id]);

  return (
    <div className="max-w-2xl">
      <Link
        href="/dashboard/creative/portfolio"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-navy-900 mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to portfolio
      </Link>
      <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-6">Edit project</h1>
      {loading ? (
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gold-600" />
      ) : error ? (
        <p className="text-red-600 text-sm">{error}</p>
      ) : item ? (
        <PortfolioItemForm mode="edit" initialItem={item} />
      ) : null}
    </div>
  );
}
