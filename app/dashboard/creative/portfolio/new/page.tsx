'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import PortfolioItemForm from '@/components/creative/PortfolioItemForm';

export default function NewPortfolioItemPage() {
  return (
    <div className="max-w-2xl">
      <Link
        href="/dashboard/creative/portfolio"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-navy-900 mb-4"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to portfolio
      </Link>
      <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 mb-6">Add project</h1>
      <PortfolioItemForm mode="new" />
    </div>
  );
}
