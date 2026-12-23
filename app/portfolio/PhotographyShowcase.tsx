'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { Button } from '@/components/ui/button';
import PhotographyCard from '@/components/portfolio/PhotographyCard';
import { PortfolioItem } from '@/types';
import { shareLink } from '@/lib/share';
import { Camera, Filter, Share2, Check } from 'lucide-react';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const buttonVariants: Variants = {
  hover: { scale: 1.05, transition: { duration: 0.2 } },
  tap: { scale: 0.95 },
};

interface PhotographyShowcaseProps {
  selectedType: 'all' | 'photography';
  items: PortfolioItem[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  heroImage?: string;
  tabsSlot: React.ReactNode;
  playingItemId: string | null;
  onPlay: (id: string) => void;
  onStopPlay: () => void;
}

export default function PhotographyShowcase({
  selectedType,
  items,
  categories,
  selectedCategory,
  onSelectCategory,
  heroImage,
  tabsSlot,
  playingItemId,
  onPlay,
  onStopPlay,
}: PhotographyShowcaseProps) {
  const [copied, setCopied] = useState(false);
  const heading = selectedType === 'photography' ? 'Photography' : 'Portfolio';

  return (
    <>
      {/* Editorial hero — real featured work as the backdrop, not stock photography */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        {heroImage && (
          <div className="absolute inset-0">
            <Image
              src={heroImage}
              alt="Brain Works Studio Africa — selected work"
              fill
              sizes="100vw"
              priority
              className="object-cover opacity-50"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/40" />
          </div>
        )}
        <div className="relative mx-auto max-w-5xl px-6 py-20 text-center sm:py-24">
          <motion.p
            className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Our Selected Work · 2019–{new Date().getFullYear()}
          </motion.p>
          <motion.h1
            className="font-serif text-4xl font-bold leading-[1.1] tracking-tight sm:text-6xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Stories told through the lens.
          </motion.h1>
          <motion.p
            className="mx-auto mt-5 max-w-xl text-base text-white/70 sm:text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            Photography, film and live production for weddings, brands and events across Ghana.
          </motion.p>
        </div>
      </section>

      {tabsSlot}

      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="flex flex-col gap-6 border-b border-gray-100 pb-10 sm:flex-row sm:items-end sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-3xl font-bold text-navy-900 sm:text-4xl">{heading}</h2>
              <button
                onClick={() => shareLink(heading, window.location.href, () => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                })}
                aria-label={`Share ${heading} section`}
                className="flex h-8 w-8 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-navy-900"
              >
                {copied ? <Check className="h-4 w-4 text-green-600" /> : <Share2 className="h-4 w-4" />}
              </button>
            </div>

            {categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 overflow-x-auto text-sm">
                {categories.map((cat, i) => (
                  <div key={cat} className="flex shrink-0 items-center gap-3">
                    {i > 0 && <span className="text-gray-300">—</span>}
                    <button
                      onClick={() => onSelectCategory(cat)}
                      className={`shrink-0 whitespace-nowrap transition-colors ${
                        selectedCategory === cat ? 'font-semibold text-navy-900' : 'text-gray-400 hover:text-navy-700'
                      }`}
                    >
                      {cat === 'all' ? 'All' : cat}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {items.length === 0 ? (
            <div className="py-16 text-center">
              <Camera className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-4 text-lg font-medium text-navy-900">No items found</p>
              <p className="mt-1 text-gray-500">Try a different category.</p>
              <motion.div variants={buttonVariants} whileHover="hover" whileTap="tap" className="mt-6 inline-block">
                <Button
                  variant="outline"
                  className="rounded-full border-gold-600 px-6 py-2 text-gold-600 shadow-sm transition-colors hover:bg-gold-500 hover:text-white"
                  onClick={() => onSelectCategory('all')}
                >
                  <Filter className="mr-2 h-4 w-4" />
                  Clear filter
                </Button>
              </motion.div>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4">
              <AnimatePresence mode="wait">
                {items.map((item, index) => (
                  <PhotographyCard
                    key={item.id}
                    item={item}
                    index={index}
                    isPlaying={playingItemId === item.id && !!item.videoUrl}
                    onPlay={() => onPlay(item.id)}
                    onStopPlay={onStopPlay}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
