'use client';

import { useRouter } from 'next/navigation';
import { motion, Variants } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { PortfolioItem } from '@/types';
import { Play, Camera, Video, Star, ArrowUpRight, X } from 'lucide-react';

const cardShadowVariants: Variants = {
  rest: { boxShadow: '0 8px 30px -14px rgba(0,31,68,0.35)' },
  hover: { boxShadow: '0 24px 48px -16px rgba(0,31,68,0.45)', transition: { duration: 0.4, ease: 'easeOut' } },
};

const cardImageVariants: Variants = {
  rest: { scale: 1 },
  hover: { scale: 1.06, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

const cardRevealVariants: Variants = {
  rest: { opacity: 0, y: 6 },
  hover: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

const cardPlayVariants: Variants = {
  rest: { scale: 1 },
  hover: { scale: 1.1, transition: { duration: 0.3, ease: 'easeOut' } },
};

interface PortfolioCardProps {
  item: PortfolioItem;
  aspect: string;
  isPlaying: boolean;
  onPlay: () => void;
  onStopPlay: () => void;
}

/** One portfolio project tile — shared by the main grid and the videography showcase. */
export default function PortfolioCard({ item, aspect, isPlaying, onPlay, onStopPlay }: PortfolioCardProps) {
  const router = useRouter();
  const year = new Date(item.createdAt).getFullYear();

  return (
    <Link href={`/portfolio/${item.id}`} className="block">
      <motion.div
        initial="rest"
        animate="rest"
        whileHover="hover"
        variants={cardShadowVariants}
        className={`relative ${aspect} w-full overflow-hidden rounded-xl bg-slate-100 sm:rounded-2xl`}
      >
        {isPlaying ? (
          <iframe
            src={`${item.videoUrl}?autoplay=1`}
            title={item.title}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media"
            allowFullScreen
          />
        ) : (
          <motion.div variants={cardImageVariants} className="absolute inset-0">
            <Image
              src={
                item.imageUrls && item.imageUrls.length > 0
                  ? item.imageUrls[0]
                  : item.videoUrl
                    ? '/video-placeholder.jpg'
                    : '/placeholder-image.jpg'
              }
              alt={`${item.title} — ${item.category} ${item.type === 'photography' ? 'photography' : 'videography'} by Brain Works Studio Africa, Accra, Ghana`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover"
              onError={(e) => {
                e.currentTarget.src = '/placeholder-image.jpg';
              }}
            />
          </motion.div>
        )}

        {isPlaying ? (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onStopPlay();
            }}
            aria-label="Close video"
            className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-navy-950/80 text-white shadow-sm hover:bg-navy-950 sm:right-4 sm:top-4 sm:h-9 sm:w-9"
          >
            <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        ) : (
          <>
            {item.featured && (
              <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-navy-900 shadow-sm sm:left-4 sm:top-4 sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs">
                <Star className="h-2.5 w-2.5 fill-[#CB9D06] text-[#CB9D06] sm:h-3 sm:w-3" />
                Featured
              </div>
            )}

            <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-navy-900 shadow-sm sm:right-4 sm:top-4 sm:h-9 sm:w-9">
              {item.type === 'photography' ? (
                <Camera className="h-3 w-3 sm:h-4 sm:w-4" />
              ) : (
                <Video className="h-3 w-3 sm:h-4 sm:w-4" />
              )}
            </div>

            {item.videoUrl && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <motion.button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onPlay();
                  }}
                  aria-label={`Play ${item.title}`}
                  variants={cardPlayVariants}
                  className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-white/95 shadow-lg sm:h-16 sm:w-16"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-navy-900 text-navy-900 sm:h-6 sm:w-6" />
                </motion.button>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/95 via-navy-900/55 to-transparent px-2.5 pb-2.5 pt-10 sm:px-5 sm:pb-5 sm:pt-16">
              <div className="mb-0.5 flex items-center justify-between sm:mb-1">
                <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-white/75 sm:text-xs sm:tracking-[0.12em]">
                  {item.category}
                </p>
                <p className="text-[9px] font-semibold text-white/60 sm:text-xs">{year}</p>
              </div>
              <h3 className="font-serif text-xs leading-snug text-white sm:text-xl">{item.title}</h3>
              {item.creative && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    router.push(`/creatives/${item.creative!.slug}`);
                  }}
                  className="mt-1 block text-[10px] font-medium text-gold-300 hover:text-gold-200 hover:underline sm:text-xs"
                >
                  by {item.creative.displayName}
                </button>
              )}
              <motion.div
                variants={cardRevealVariants}
                className="mt-1.5 hidden items-center gap-1.5 text-sm font-medium text-white sm:mt-3 sm:flex"
              >
                View project
                <ArrowUpRight className="h-4 w-4" />
              </motion.div>
            </div>
          </>
        )}
      </motion.div>
    </Link>
  );
}
