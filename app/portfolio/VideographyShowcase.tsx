'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PortfolioItem } from '@/types';
import { shareLink } from '@/lib/share';
import { ArrowUpRight, Play, X, Share2, Check, Sparkles } from 'lucide-react';

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const cardIn: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: 'easeOut' },
  }),
};

/** One video tile: click anywhere to play inline, no navigation; a separate
 * Share button copies/shares a direct link to this project, since it no
 * longer opens through to a detail page on click. */
function VideoTile({
  item,
  aspect,
  isPlaying,
  onPlay,
  onStopPlay,
}: {
  item: PortfolioItem;
  aspect: string;
  isPlaying: boolean;
  onPlay: () => void;
  onStopPlay: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const year = new Date(item.createdAt).getFullYear();

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !isPlaying && onPlay()}
      onKeyDown={(e) => {
        if (!isPlaying && (e.key === 'Enter' || e.key === ' ')) onPlay();
      }}
      className={`relative ${aspect} w-full overflow-hidden rounded-xl bg-slate-900 sm:rounded-2xl ${isPlaying ? '' : 'cursor-pointer'}`}
    >
      {isPlaying ? (
        <>
          <iframe
            src={`${item.videoUrl}?autoplay=1`}
            title={item.title}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStopPlay();
            }}
            aria-label="Close video"
            className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-navy-950/80 text-white shadow-sm hover:bg-navy-950 sm:right-3 sm:top-3"
          >
            <X className="h-4 w-4" />
          </button>
        </>
      ) : (
        <>
          <Image
            src={item.imageUrls?.[0] || '/video-placeholder.jpg'}
            alt={`${item.title} — ${item.category} videography by Brain Works Studio Africa, Accra, Ghana`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/15 to-transparent" />

          <button
            onClick={(e) => {
              e.stopPropagation();
              shareLink(item.title, `${window.location.origin}/portfolio/${item.id}`, () => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              });
            }}
            aria-label={`Share ${item.title}`}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-navy-900 shadow-sm hover:bg-white sm:right-3 sm:top-3"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Share2 className="h-3.5 w-3.5" />}
          </button>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 shadow-lg transition-transform group-hover:scale-105 sm:h-16 sm:w-16">
              <Play className="ml-0.5 h-5 w-5 fill-navy-900 text-navy-900 sm:h-6 sm:w-6" />
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-0 px-3 pb-3 pt-10 sm:px-4 sm:pb-4">
            <div className="mb-1 flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-white/75 sm:text-xs">
                {item.category}
              </p>
              <p className="text-[10px] font-semibold text-white/60 sm:text-xs">{year}</p>
            </div>
            <h3 className="font-serif text-sm leading-snug text-white sm:text-lg">{item.title}</h3>
          </div>
        </>
      )}
    </div>
  );
}

interface VideographyShowcaseProps {
  allVideoItems: PortfolioItem[];
  items: PortfolioItem[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  playingItemId: string | null;
  onPlay: (id: string) => void;
  onStopPlay: () => void;
  tabsSlot: React.ReactNode;
}

export default function VideographyShowcase({
  allVideoItems,
  items,
  categories,
  selectedCategory,
  onSelectCategory,
  playingItemId,
  onPlay,
  onStopPlay,
  tabsSlot,
}: VideographyShowcaseProps) {
  const [sectionCopied, setSectionCopied] = useState(false);
  const featured = allVideoItems.find((i) => i.featured) ?? allVideoItems[0];
  const heroImage = featured?.imageUrls?.[0];
  const pillCategories = categories.filter((c) => c !== 'all').slice(0, 3);
  const yearsActive = new Date().getFullYear() - 2019;
  const featuredIsPlaying = !!featured && playingItemId === featured.id;

  return (
    <>
      {/* Hero — dark, cinematic, a real featured film as the backdrop */}
      <section className="relative overflow-hidden bg-navy-950 pb-16 pt-20 text-white sm:pb-20 sm:pt-28">
        {heroImage && (
          <div className="absolute inset-0">
            <Image
              src={heroImage}
              alt={featured?.title || 'Brain Works Studio Africa — film and video production'}
              fill
              sizes="100vw"
              priority
              className="object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/85 to-navy-950/40" />
          </div>
        )}
        <div className="relative mx-auto max-w-7xl px-6">
          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold-300"
          >
            Film &amp; Video Production
          </motion.p>
          <motion.h1
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ delay: 0.1 }}
            className="max-w-xl font-serif text-4xl font-bold leading-[1.05] sm:text-6xl"
          >
            Stories that move.
          </motion.h1>
          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ delay: 0.2 }}
            className="mt-5 max-w-md text-base text-white/70 sm:text-lg"
          >
            Documentaries, commercials and live broadcasts — produced end-to-end, from concept to final cut.
          </motion.p>
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            transition={{ delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-bold text-navy-950 transition-colors hover:bg-gold-400"
            >
              Start a Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            {pillCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className="rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-white/80 transition-colors hover:border-white/50 hover:text-white"
              >
                {cat}
              </button>
            ))}
            <button
              onClick={() =>
                shareLink('Film & Video Production', window.location.href, () => {
                  setSectionCopied(true);
                  setTimeout(() => setSectionCopied(false), 2000);
                })
              }
              className="flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-white/80 transition-colors hover:border-white/50 hover:text-white"
            >
              {sectionCopied ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              {sectionCopied ? 'Link copied' : 'Share this section'}
            </button>
          </motion.div>
        </div>
      </section>

      {tabsSlot}

      {/* Featured film — the one loud element on the screen; plays inline, same as the grid below */}
      {featured && (
        <section className="bg-white py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold-600">Featured Film</p>
                <h2 className="font-serif text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">
                  {featured.title}
                </h2>
                {featured.caption && (
                  <p className="mt-4 max-w-md text-sm text-gray-600 sm:text-base">{featured.caption}</p>
                )}
                <div className="mt-6 flex items-center gap-2 text-sm text-gray-400">
                  <Sparkles className="h-4 w-4" />
                  {yearsActive}+ years producing film and video work across Ghana
                </div>
              </motion.div>

              <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                transition={{ delay: 0.1 }}
              >
                <VideoTile
                  item={featured}
                  aspect="aspect-video"
                  isPlaying={featuredIsPlaying}
                  onPlay={() => onPlay(featured.id)}
                  onStopPlay={onStopPlay}
                />
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Portfolio heading + filter */}
      <section className="bg-white pb-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="flex flex-col items-start justify-between gap-6 border-t border-gray-100 pb-10 pt-12 sm:flex-row sm:items-end"
          >
            <h2 className="max-w-lg font-serif text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">
              Every frame tells a story.
            </h2>

            {categories.length > 2 && (
              <Select value={selectedCategory} onValueChange={onSelectCategory}>
                <SelectTrigger className="w-[200px] rounded-full border-gray-200 bg-white shadow-sm">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </motion.div>
        </div>
      </section>

      {/* Grid — click plays inline, no detail page; each tile has its own Share button */}
      <section className="bg-white pb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {items.length === 0 ? (
            <p className="py-12 text-center text-gray-500">No videos in this category yet.</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  custom={index}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={cardIn}
                >
                  <VideoTile
                    item={item}
                    aspect="aspect-video"
                    isPlaying={playingItemId === item.id}
                    onPlay={() => onPlay(item.id)}
                    onStopPlay={onStopPlay}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
