'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, Variants } from 'framer-motion';
import Image from 'next/image';
import Layout from '@/components/Layout';
import { CreativeProfile, SocialPlatformKey } from '@/types';
import { Instagram, Music2, Facebook, Linkedin, Youtube, Globe, LucideIcon } from 'lucide-react';

const SOCIAL_ICONS: Record<SocialPlatformKey, LucideIcon> = {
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

const bioOverlayVariants: Variants = {
  rest: { opacity: 0, y: 8 },
  hover: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

const socialRevealVariants: Variants = {
  rest: { opacity: 0, x: -8 },
  hover: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.2, ease: 'easeOut', staggerChildren: 0.05, delayChildren: 0.05 },
  },
};

const socialIconVariants: Variants = {
  rest: { opacity: 0, scale: 0.5 },
  hover: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 15 } },
};

function socialEntries(creative: CreativeProfile) {
  return (Object.entries(creative.socials) as [SocialPlatformKey, string | undefined][])
    .filter((entry): entry is [SocialPlatformKey, string] => !!entry[1])
    .map(([platform, url]) => ({ platform, url, icon: SOCIAL_ICONS[platform] }));
}

export default function CreativesPageClient({ creatives }: { creatives: CreativeProfile[] }) {
  const router = useRouter();

  const specialisations = useMemo(() => {
    const set = new Set<string>();
    creatives.forEach((c) => {
      (c.specialisation || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((s) => set.add(s));
    });
    return Array.from(set).sort();
  }, [creatives]);

  const [activeFilter, setActiveFilter] = useState('All');

  const filtered = useMemo(() => {
    if (activeFilter === 'All') return creatives;
    return creatives.filter((c) => (c.specialisation || '').toLowerCase().includes(activeFilter.toLowerCase()));
  }, [creatives, activeFilter]);

  const tabs = ['All', ...specialisations];

  // Feature whoever has the most to say as the quote card, same way the
  // reference breaks up its grid with one accent tile — only when that bio
  // is actually long enough to be worth reading as a pull-quote.
  const quoteCreative = useMemo(() => {
    const candidates = filtered.filter((c) => (c.bio || '').trim().length >= 40);
    if (candidates.length === 0) return null;
    return candidates.reduce((longest, c) => ((c.bio || '').length > (longest.bio || '').length ? c : longest));
  }, [filtered]);

  const gridCreatives = filtered.filter((c) => c.uid !== quoteCreative?.uid);

  return (
    <Layout>
      <section className="bg-white py-10 sm:py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div variants={sectionVariants} initial="hidden" animate="visible">
            <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wide mb-3">
              <span className="text-gold-600">&#10022;</span>
              <span className="border border-navy-900 rounded-full px-2 py-0.5">WHO</span>
              <span className="border border-navy-900 rounded-full px-2 py-0.5">WE</span>
              <span className="border border-navy-900 rounded-full px-2 py-0.5">ARE</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[0.96] text-navy-900 uppercase">
              A team of
              <br />
              creative storytellers
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-12 mt-9 mb-10 sm:mt-10 sm:mb-12">
              <h2 className="text-[11px] font-bold leading-relaxed max-w-xs uppercase text-navy-900">
                The photographers, videographers and designers behind Brain Works Studio Africa.
              </h2>
              <p className="text-[11px] leading-relaxed text-gray-500">
                Each creative here manages their own profile and portfolio — the projects they choose to feature
                on the company portfolio are credited back to them, linking right here.
              </p>
            </div>
          </motion.div>

          {tabs.length > 1 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm mb-8">
              {tabs.map((tab, i) => (
                <div key={tab} className="flex items-center gap-3">
                  {i > 0 && <span className="text-gray-300">&mdash;</span>}
                  <button
                    onClick={() => setActiveFilter(tab)}
                    className={
                      activeFilter === tab
                        ? 'font-semibold text-navy-900'
                        : 'text-gray-400 hover:text-navy-900 transition-colors'
                    }
                  >
                    {tab}
                  </button>
                </div>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <p className="text-center text-gray-500 py-16">
              {creatives.length === 0 ? 'No creative profiles are published yet.' : 'No creatives match this category yet.'}
            </p>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {gridCreatives.map((creative, index) => {
                const socials = socialEntries(creative);
                return (
                  <motion.div
                    key={creative.uid}
                    custom={index}
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    className="min-w-0"
                  >
                    <motion.div
                      role="link"
                      tabIndex={0}
                      onClick={() => router.push(`/creatives/${creative.slug}`)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') router.push(`/creatives/${creative.slug}`);
                      }}
                      className="group block cursor-pointer"
                      initial="rest"
                      animate="rest"
                      whileHover="hover"
                    >
                      <div className="relative w-full aspect-[1/1.04] bg-gray-100 overflow-hidden rounded-[0_17px_10px_10px]">
                        {creative.profileImageUrl ? (
                          <Image
                            src={creative.profileImageUrl}
                            alt={creative.displayName}
                            fill
                            className="object-cover object-top"
                            sizes="(max-width: 1024px) 50vw, 25vw"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl font-serif text-gold-400">
                            {creative.displayName.charAt(0)}
                          </div>
                        )}
                        {creative.bio && (
                          <motion.div
                            variants={bioOverlayVariants}
                            className="pointer-events-none absolute inset-x-0 bottom-0 hidden lg:flex flex-col justify-end bg-gradient-to-t from-navy-900/90 via-navy-900/50 to-transparent p-3 pt-10"
                          >
                            <p className="text-[10px] leading-relaxed text-white/90 line-clamp-5">{creative.bio}</p>
                          </motion.div>
                        )}
                      </div>
                      <div className="inline-block border border-navy-900 rounded-full px-[7px] py-0.5 text-[11px] font-bold text-navy-900 mt-2.5 mb-1">
                        {creative.displayName}
                      </div>
                      <div className="flex items-center gap-2 min-h-[18px]">
                        <p className="text-[10px] text-gray-500">
                          {creative.title || creative.specialisation || 'Creative'}
                        </p>
                        {socials.length > 0 && (
                          <>
                            <div className="flex items-center gap-1.5 lg:hidden">
                              {socials.map(({ platform, url, icon: Icon }) => (
                                <a
                                  key={platform}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`${creative.displayName} on ${platform}`}
                                  className="text-gray-400 hover:text-gold-600 transition-colors"
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </a>
                              ))}
                            </div>
                            <motion.div variants={socialRevealVariants} className="hidden lg:flex items-center gap-1.5">
                              {socials.map(({ platform, url, icon: Icon }) => (
                                <motion.a
                                  key={platform}
                                  variants={socialIconVariants}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  aria-label={`${creative.displayName} on ${platform}`}
                                  className="text-gray-400 hover:text-gold-600 transition-colors"
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </motion.a>
                              ))}
                            </motion.div>
                          </>
                        )}
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}

              {quoteCreative && (
                <motion.div
                  custom={gridCreatives.length}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="min-w-0"
                >
                  <div
                    role="link"
                    tabIndex={0}
                    onClick={() => router.push(`/creatives/${quoteCreative.slug}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') router.push(`/creatives/${quoteCreative.slug}`);
                    }}
                    className="w-full h-full min-h-[220px] bg-navy-900 rounded-[0_17px_10px_10px] p-3.5 flex flex-col justify-between cursor-pointer"
                  >
                    {(() => {
                      const socials = socialEntries(quoteCreative);
                      return socials.length > 0 ? (
                        <div className="flex gap-1.5">
                          {socials.map(({ platform, url, icon: Icon }) => (
                            <a
                              key={platform}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`${quoteCreative.displayName} on ${platform}`}
                              className="h-[18px] w-[18px] rounded-full bg-gold-500 text-navy-900 flex items-center justify-center"
                            >
                              <Icon className="h-2.5 w-2.5" />
                            </a>
                          ))}
                        </div>
                      ) : (
                        <div />
                      );
                    })()}
                    <blockquote className="text-[10px] leading-relaxed text-white/80 my-4 line-clamp-6">
                      &ldquo;{quoteCreative.bio}&rdquo;
                    </blockquote>
                    <div>
                      <div className="inline-block border border-gold-500 rounded-full px-[7px] py-0.5 text-[11px] font-bold text-gold-400 mb-1">
                        {quoteCreative.displayName}
                      </div>
                      <p className="text-[10px] text-gold-200 pl-0.5">
                        {quoteCreative.title || quoteCreative.specialisation || 'Creative'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
