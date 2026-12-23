'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, Variants } from 'framer-motion';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import PhotographyShowcase from './PhotographyShowcase';
import VideographyShowcase from './VideographyShowcase';
import { PortfolioItem } from '@/types';
import { Camera, Video } from 'lucide-react';
import Link from 'next/link';

interface PortfolioPageClientProps {
  initialItems: PortfolioItem[];
}

type PortfolioType = 'all' | 'photography' | 'videography';

export default function PortfolioPageClient({ initialItems }: PortfolioPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [portfolioItems] = useState<PortfolioItem[]>(initialItems);
  const [filteredItems, setFilteredItems] = useState<PortfolioItem[]>(initialItems);
  // getPortfolioItems() already sorts featured-first, so the first item with
  // a photo is the strongest real image to use as the hero backdrop.
  const heroImage = portfolioItems.find((item) => item.imageUrls.length > 0)?.imageUrls[0];
  const initialType = (searchParams.get('type') as PortfolioType) || 'all';
  const [selectedType, setSelectedType] = useState<PortfolioType>(
    ['all', 'photography', 'videography'].includes(initialType) ? initialType : 'all'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  // Which card (if any) is playing its video inline, right in the grid.
  const [playingItemId, setPlayingItemId] = useState<string | null>(null);

  useEffect(() => {
    let filtered = portfolioItems;
    if (selectedType !== 'all') {
      filtered = filtered.filter((item) => item.type === selectedType);
    }
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }
    setFilteredItems(filtered);
  }, [portfolioItems, selectedType, selectedCategory]);

  // Get unique categories based on selected type
  const getCategories = () => {
    const relevantItems = selectedType === 'all'
      ? portfolioItems
      : portfolioItems.filter(item => item.type === selectedType);
    return ['all', ...Array.from(new Set(relevantItems.map((item) => item.category).filter(Boolean)))];
  };

  const categories = getCategories();

  // Count items by type
  const photographyCount = portfolioItems.filter(item => item.type === 'photography').length;
  const videographyCount = portfolioItems.filter(item => item.type === 'videography').length;
  const allVideoItems = portfolioItems.filter((item) => item.type === 'videography');

  // The selected type lives in the URL (?type=videography) so the section
  // itself — not just an individual project — can be linked and shared.
  const selectType = (type: PortfolioType) => {
    setSelectedType(type);
    setSelectedCategory('all');
    const url = type === 'all' ? '/portfolio' : `/portfolio?type=${type}`;
    router.replace(url, { scroll: false });
  };

  // Shared between both layouts, but rendered after each one's own hero —
  // so visitors see the work before they see the switcher.
  const typeTabs = (
    <section className="border-b border-gray-100 bg-white py-5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-center overflow-x-auto px-4"
      >
        <div className="inline-flex flex-nowrap items-center gap-1 rounded-full bg-gray-100 p-1">
          <button
            onClick={() => selectType('all')}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 sm:px-6 sm:py-3 sm:text-base ${
              selectedType === 'all'
                ? 'bg-gold-600 text-white shadow-md'
                : 'text-gray-600 hover:text-gold-600'
            }`}
          >
            All
            <span className="hidden text-xs opacity-75 sm:inline">({portfolioItems.length})</span>
          </button>
          <button
            onClick={() => selectType('photography')}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 sm:px-6 sm:py-3 sm:text-base ${
              selectedType === 'photography'
                ? 'bg-gold-600 text-white shadow-md'
                : 'text-gray-600 hover:text-gold-600'
            }`}
          >
            <Camera className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Photography
            <span className="hidden text-xs opacity-75 sm:inline">({photographyCount})</span>
          </button>
          <button
            onClick={() => selectType('videography')}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 sm:px-6 sm:py-3 sm:text-base ${
              selectedType === 'videography'
                ? 'bg-gold-600 text-white shadow-md'
                : 'text-gray-600 hover:text-gold-600'
            }`}
          >
            <Video className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            Videography
            <span className="hidden text-xs opacity-75 sm:inline">({videographyCount})</span>
          </button>
        </div>
      </motion.div>
    </section>
  );

  return (
    <Layout>
      {selectedType === 'videography' ? (
        <VideographyShowcase
          allVideoItems={allVideoItems}
          items={filteredItems}
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          playingItemId={playingItemId}
          onPlay={setPlayingItemId}
          onStopPlay={() => setPlayingItemId(null)}
          tabsSlot={typeTabs}
        />
      ) : (
        <PhotographyShowcase
          selectedType={selectedType}
          items={filteredItems}
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          heroImage={heroImage}
          tabsSlot={typeTabs}
          playingItemId={playingItemId}
          onPlay={setPlayingItemId}
          onStopPlay={() => setPlayingItemId(null)}
        />
      )}

      {/* Closing CTA — shared by both layouts */}
      <section className="bg-navy-950 py-20 text-center text-white sm:py-24">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-5xl">
            Let&rsquo;s create something worth remembering.
          </h2>
          <p className="mt-5 text-base text-white/70 sm:text-lg">
            From photography to full-scale productions, we&rsquo;d love to hear what you&rsquo;re planning.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/contact" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto bg-gold-500 text-white hover:bg-gold-400 rounded-full px-8 py-6 font-bold">
                Start a Project
              </Button>
            </Link>
            <Link href="/booking" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto rounded-full border-2 border-white/30 bg-transparent px-8 py-6 font-bold text-white hover:bg-white/10"
              >
                Book a Photoshoot
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
