'use client';

import { useMemo, useState } from 'react';
import { motion, Variants } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import Layout from '@/components/Layout';
import { CreativeProfile } from '@/types';
import { ArrowUpRight } from 'lucide-react';

const panelVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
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

function firstSentence(bio?: string): string {
  if (!bio) return 'Creative at Brain Works Studio Africa.';
  const trimmed = bio.trim();
  const match = trimmed.match(/^.*?[.!?](?:\s|$)/);
  return (match ? match[0] : trimmed).trim();
}

export default function CreativesPageClient({ creatives }: { creatives: CreativeProfile[] }) {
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

  return (
    <Layout>
      <section className="bg-white py-10 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            className="rounded-3xl bg-white p-6 sm:p-10"
          >
            {/* Header row: title + filter tabs */}
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between mb-8 sm:mb-10">
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900">Creatives</h1>
                <p className="text-gray-500 mt-2 max-w-md">
                  The photographers, videographers and designers behind Brain Works Studio Africa&rsquo;s work.
                </p>
              </div>
              {tabs.length > 1 && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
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
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
              <p className="text-center text-gray-500 py-16">
                {creatives.length === 0 ? 'No creative profiles are published yet.' : 'No creatives match this category yet.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
                {filtered.map((creative, index) => (
                  <motion.div
                    key={creative.uid}
                    custom={index}
                    variants={cardVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                  >
                    <Link href={`/creatives/${creative.slug}`} className="group block h-full">
                      <div className="relative aspect-[4/5] bg-gray-100 overflow-hidden rounded-xl">
                        {creative.profileImageUrl ? (
                          <Image
                            src={creative.profileImageUrl}
                            alt={creative.displayName}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                            className="object-cover grayscale-[15%] group-hover:grayscale-0 transition-all duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-5xl font-serif text-gold-400">
                            {creative.displayName.charAt(0)}
                          </div>
                        )}
                        <span className="absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 flex items-center justify-center shadow-sm group-hover:bg-gold-600 transition-colors">
                          <ArrowUpRight className="h-4 w-4 text-navy-900 group-hover:text-white transition-colors" />
                        </span>
                      </div>

                      <div className="pt-4 px-1">
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-navy-900">
                          {creative.displayName}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                          {creative.title || creative.specialisation || 'Creative'}
                          {creative.location ? ` — ${creative.location}` : ''}
                        </p>

                        <div className="flex items-baseline gap-1.5 mt-4">
                          <span className="text-3xl font-bold text-navy-900">
                            {typeof creative.yearsExperience === 'number' ? creative.yearsExperience : '—'}
                          </span>
                          <span className="text-xs text-gray-400 uppercase tracking-wide">
                            {typeof creative.yearsExperience === 'number' ? 'Years Experience' : ''}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 mt-3 leading-relaxed line-clamp-2">
                          {firstSentence(creative.bio)}
                        </p>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
