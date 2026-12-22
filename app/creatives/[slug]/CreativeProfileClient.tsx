'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreativeProfile, PortfolioItem } from '@/types';
import {
  Instagram,
  Facebook,
  Linkedin,
  Youtube,
  Globe,
  Music2,
  MapPin,
  Play,
  X,
  FolderOpen,
  Mail,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const SOCIAL_ICONS: Record<string, any> = {
  instagram: Instagram,
  tiktok: Music2,
  facebook: Facebook,
  linkedin: Linkedin,
  youtube: Youtube,
  website: Globe,
};

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 15 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, delay: i * 0.05, ease: 'easeOut' },
  }),
};

export default function CreativeProfileClient({
  profile,
  portfolio,
}: {
  profile: CreativeProfile;
  portfolio: PortfolioItem[];
}) {
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const socialEntries = Object.entries(profile.socials || {}).filter(([, url]) => url);

  useEffect(() => {
    if (!lightboxItem) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        return;
      }
      if (lightboxItem.type !== 'photography' || lightboxItem.imageUrls.length <= 1) return;
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i - 1 + lightboxItem.imageUrls.length) % lightboxItem.imageUrls.length);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i + 1) % lightboxItem.imageUrls.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxItem]);

  return (
    <Layout>
      {/* Hero */}
      <section
        className="relative h-[46vh] min-h-[320px] w-full bg-navy-900 bg-cover bg-center"
        style={profile.coverImageUrl ? { backgroundImage: `url(${profile.coverImageUrl})` } : undefined}
      >
        <div className="absolute inset-0 bg-black/40" />
      </section>

      <section className="bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={sectionVariants} initial="hidden" animate="visible" className="pb-10">
            {/* The avatar overlaps the cover photo; the text below it never does,
                regardless of how many lines it ends up being (title/location/
                experience/socials all optional and variable in length). */}
            <div className="-mt-16 sm:-mt-20 h-32 w-32 sm:h-36 sm:w-36 rounded-full border-4 border-white bg-gray-100 overflow-hidden shrink-0 relative shadow-lg">
              {profile.profileImageUrl ? (
                <Image src={profile.profileImageUrl} alt={profile.displayName} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-serif text-gold-500">
                  {profile.displayName.charAt(0)}
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
              <div className="flex-1">
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900">{profile.displayName}</h1>
                {profile.title && <p className="text-gold-600 font-semibold mt-1">{profile.title}</p>}
                <p className="text-sm text-gray-500 mt-1">Creative at Brain Works Studio Africa</p>
                <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-gray-500">
                  {profile.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {profile.location}
                    </span>
                  )}
                  {typeof profile.yearsExperience === 'number' && (
                    <span>{profile.yearsExperience}+ years experience</span>
                  )}
                </div>
                {socialEntries.length > 0 && (
                  <div className="flex gap-3 mt-4">
                    {socialEntries.map(([key, url]) => {
                      const Icon = SOCIAL_ICONS[key] || Globe;
                      return (
                        <a
                          key={key}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={key}
                          className="text-gray-400 hover:text-gold-600 transition-colors"
                        >
                          <Icon className="h-5 w-5" />
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
              <Link href="/contact">
                <Button className="bg-gold-600 hover:bg-gold-700 text-white">
                  <Mail className="h-4 w-4 mr-1.5" />
                  Get in touch
                </Button>
              </Link>
            </div>
          </motion.div>

          {(profile.bio || profile.skills?.length > 0) && (
            <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }} className="pb-10 border-t border-gray-100 pt-8">
              {profile.bio && <p className="text-gray-700 leading-relaxed max-w-3xl whitespace-pre-line">{profile.bio}</p>}
              {profile.skills && profile.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {profile.skills.map((skill) => (
                    <Badge key={skill} variant="outline" className="border-gold-300 text-navy-900">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* Portfolio */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900 mb-8">Portfolio</h2>
          {portfolio.length === 0 ? (
            <p className="text-gray-500">No published projects yet.</p>
          ) : (
            <div className="columns-2 sm:columns-3 lg:columns-4 gap-4">
              {portfolio.map((item, index) => (
                <motion.div
                  key={item.id}
                  custom={index}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="relative mb-4 break-inside-avoid rounded-lg overflow-hidden cursor-pointer group bg-gray-200"
                  onClick={() => {
                    setLightboxItem(item);
                    setLightboxIndex(0);
                  }}
                >
                  {item.imageUrls?.[0] && (
                    <img
                      src={item.imageUrls[0]}
                      alt={item.title}
                      className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  {item.type === 'videography' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                      <div className="h-10 w-10 rounded-full bg-white/90 flex items-center justify-center">
                        <Play className="h-4 w-4 text-navy-900 ml-0.5" />
                      </div>
                    </div>
                  )}
                  {item.type === 'photography' && item.imageUrls.length > 1 && (
                    <span className="absolute top-2 right-2 rounded-full bg-black/60 text-white text-xs font-medium px-2 py-0.5">
                      {item.imageUrls.length}
                    </span>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-sm font-medium truncate">{item.title}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={() => setLightboxItem(null)}
          >
            <button
              onClick={() => setLightboxItem(null)}
              className="absolute top-4 right-4 text-white/80 hover:text-white"
              aria-label="Close"
            >
              <X className="h-7 w-7" />
            </button>
            <div className="max-w-4xl w-full relative" onClick={(e) => e.stopPropagation()}>
              {lightboxItem.type === 'videography' && lightboxItem.videoUrl ? (
                <div className="aspect-video w-full">
                  <iframe src={lightboxItem.videoUrl} className="w-full h-full rounded-lg" allowFullScreen />
                </div>
              ) : (
                <>
                  <img
                    src={lightboxItem.imageUrls?.[lightboxIndex]}
                    alt={lightboxItem.title}
                    className="w-full max-h-[80vh] object-contain rounded-lg mx-auto"
                  />
                  {lightboxItem.imageUrls.length > 1 && (
                    <>
                      <button
                        onClick={() =>
                          setLightboxIndex((i) => (i - 1 + lightboxItem.imageUrls.length) % lightboxItem.imageUrls.length)
                        }
                        aria-label="Previous image"
                        className="absolute left-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => setLightboxIndex((i) => (i + 1) % lightboxItem.imageUrls.length)}
                        aria-label="Next image"
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs font-medium text-white bg-black/60 px-2.5 py-1 rounded-full">
                        {lightboxIndex + 1} / {lightboxItem.imageUrls.length}
                      </span>
                    </>
                  )}
                </>
              )}
              <div className="mt-4 text-center text-white">
                <p className="font-semibold">{lightboxItem.title}</p>
                {lightboxItem.caption && <p className="text-sm text-white/70 mt-1">{lightboxItem.caption}</p>}
                {lightboxItem.driveUrl && (
                  <a
                    href={lightboxItem.driveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-3 text-sm text-gold-400 hover:text-gold-300"
                  >
                    <FolderOpen className="h-4 w-4" />
                    View full project on Google Drive
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Layout>
  );
}
