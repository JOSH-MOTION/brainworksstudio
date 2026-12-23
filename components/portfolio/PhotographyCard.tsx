'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, Variants } from 'framer-motion';
import { PortfolioItem } from '@/types';
import { shareLink } from '@/lib/share';
import { ArrowUpRight, Play, Video, X, Share2, Check, Star } from 'lucide-react';

const cardIn: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: (i % 8) * 0.06, ease: 'easeOut' },
  }),
};

interface PhotographyCardProps {
  item: PortfolioItem;
  index: number;
  isPlaying: boolean;
  onPlay: () => void;
  onStopPlay: () => void;
}

/** A project tile in the "Mentors"-style grid: photo on top, a small
 * arrow-link in its corner, then the project's real facts underneath —
 * no fabricated ratings, just what we actually know about the shoot. */
export default function PhotographyCard({ item, index, isPlaying, onPlay, onStopPlay }: PhotographyCardProps) {
  const [copied, setCopied] = useState(false);
  const year = new Date(item.createdAt).getFullYear();
  const photoCount = item.imageUrls?.length || 0;
  const isVideo = item.type === 'videography' && !!item.videoUrl;

  return (
    <motion.div custom={index} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-40px' }} variants={cardIn}>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-gray-100">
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
                e.preventDefault();
                e.stopPropagation();
                onStopPlay();
              }}
              aria-label="Close video"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-navy-950/80 text-white shadow-sm hover:bg-navy-950"
            >
              <X className="h-4 w-4" />
            </button>
          </>
        ) : (
          <Link href={`/portfolio/${item.id}`} className="group block h-full w-full">
            <Image
              src={item.imageUrls?.[0] || '/placeholder-image.jpg'}
              alt={`${item.title} — ${item.category} ${item.type} by Brain Works Studio Africa, Accra, Ghana`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.src = '/placeholder-image.jpg';
              }}
            />

            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-navy-900 shadow-sm transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight className="h-4 w-4" />
            </span>

            {isVideo && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onPlay();
                }}
                aria-label={`Play ${item.title}`}
                className="pointer-events-auto absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/95 shadow-lg"
              >
                <Play className="ml-0.5 h-4 w-4 fill-navy-900 text-navy-900" />
              </button>
            )}
          </Link>
        )}
      </div>

      <div className="pt-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-sm font-semibold uppercase tracking-wide text-navy-900">
            {item.title}
          </h3>
          {item.featured && <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-gold-500 text-gold-500" />}
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {item.category} <span className="mx-1 text-gray-300">—</span> {year}
        </p>

        <div className="mt-3 flex items-end justify-between">
          {isVideo ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
              <Video className="h-3.5 w-3.5" />
              Video
            </span>
          ) : (
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-2xl font-bold text-navy-900">{photoCount}</span>
              <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
                {photoCount === 1 ? 'Photo' : 'Photos'}
              </span>
            </div>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              shareLink(item.title, `${window.location.origin}/portfolio/${item.id}`, () => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              });
            }}
            aria-label={`Share ${item.title}`}
            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-100 hover:text-navy-900"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Share2 className="h-3.5 w-3.5" />}
          </button>
        </div>

        {(item.caption || item.creative) && (
          <p className="mt-2 line-clamp-2 text-xs text-gray-500">
            {item.caption || `by ${item.creative!.displayName}`}
          </p>
        )}
      </div>
    </motion.div>
  );
}
