'use client';

import { useState } from 'react';
import { motion, Variants } from 'framer-motion';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, ArrowUpRight, Star, Play, Check } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import VideoPlayer from '@/components/VideoPlayer';
import { SERVICE_PILLARS, GOOGLE_QUOTES, HOW_IT_WORKS } from '@/lib/site-config';
import { PortfolioItem } from '@/types';
import MotionCard from '@/components/MotionCard';
import ImageCard from '@/components/ImageCard';
import GoogleRatingBadge from '@/components/GoogleRatingBadge';
import GoogleG from '@/components/GoogleG';
import RotatingBadge from '@/components/RotatingBadge';

// Animation variants
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

// Fixed offsets (px) + rotation (deg) fanning real portfolio photos out in
// an arc above the final CTA, centred on the headline.
const FAN_POSITIONS = [
  { x: -230, y: 60, rotate: -22 },
  { x: -140, y: 0, rotate: -13 },
  { x: -48, y: -28, rotate: -5 },
  { x: 48, y: -28, rotate: 5 },
  { x: 140, y: 0, rotate: 13 },
  { x: 230, y: 60, rotate: 22 },
];

// Shallow, compact arch (large radius + narrow angle window) for the real
// portfolio photos above "What We Do" — same geometry proven not to overlap
// the heading below it. Coordinate space is a 900x260 box, converted to %.
const ARC_CX = 450;
const ARC_CY = 892;
const ARC_R = 852;
const ARC_START_DEG = 118;
const ARC_END_DEG = 62;
const ARC_SIZES = [1, 1.18, 1.3, 1.3, 1.18, 1];
const ARC_POSITIONS = ARC_SIZES.map((scale, i, arr) => {
  const t = i / (arr.length - 1);
  const deg = ARC_START_DEG + (ARC_END_DEG - ARC_START_DEG) * t;
  const rad = (deg * Math.PI) / 180;
  const x = ARC_CX + ARC_R * Math.cos(rad);
  const y = ARC_CY - ARC_R * Math.sin(rad);
  return {
    leftPct: (x / 900) * 100,
    topPct: (y / 260) * 100,
    rotate: (deg - 90) * -0.22,
    scale,
  };
});

// Three of WHY_BWSA's six differentiators, reused verbatim for the hero's
// editorial pillar strip (same real copy, no new claims invented).
const HERO_PILLARS = [
  { title: 'Creative direction', description: 'Concept and story first — every shoot starts with what the work needs to achieve.' },
  { title: 'Production capability', description: 'From a lean social crew to multi-camera commercial and live productions.' },
  { title: 'Storytelling', description: 'Visuals built around people and message, not just pretty frames.' },
];

// Concave gallery strip: 7 panels curving inward via CSS 3D transforms, the
// two outer slots carrying cultural motif artwork and the five inner slots
// carrying real portfolio photos (selectedWork).
const GALLERY_HEIGHT_CLASSES = [
  'lg:h-[370px] h-[270px]',
  'lg:h-[330px] h-[255px]',
  'lg:h-[300px] h-[240px]',
  'lg:h-[282px] h-[265px]',
  'lg:h-[300px] h-[240px]',
  'lg:h-[330px] h-[255px]',
  'lg:h-[370px] h-[270px]',
];
// translateZ is deliberately small — with perspective, a positive translateZ
// magnifies a card's painted size without pushing its flex siblings out of
// the way, so anything much larger than this starts visually overlapping
// the cards next to it.
const GALLERY_TRANSFORMS = [
  { rotateYDeg: 22, translateZPx: 0 },
  { rotateYDeg: 14, translateZPx: 0 },
  { rotateYDeg: 7, translateZPx: 0 },
  { rotateYDeg: 0, translateZPx: 0 },
  { rotateYDeg: -7, translateZPx: 0 },
  { rotateYDeg: -14, translateZPx: 0 },
  { rotateYDeg: -22, translateZPx: 0 },
];

const WHY_BWSA = [
  { title: 'Creative direction', description: 'Concept and story first — every shoot starts with what the work needs to achieve.' },
  { title: 'Production capability', description: 'From a lean social crew to multi-camera commercial and live productions.' },
  { title: 'Reliable crew', description: 'An experienced team that turns up prepared, on time and briefed.' },
  { title: 'Technical expertise', description: 'Cinema cameras, lighting, drone, sound and live switching handled in-house.' },
  { title: 'Storytelling', description: 'Visuals built around people and message, not just pretty frames.' },
  { title: 'Post-production', description: 'Edit, colour, motion graphics and sound delivered for every platform.' },
];

interface Review {
  id: string;
  clientName: string;
  clientImage?: string;
  rating: number;
  reviewText: string;
  serviceType: string;
  approved: boolean;
  adminResponse?: string;
}

export default function HomePageClient({
  initialReviews,
  selectedWork,
}: {
  initialReviews: Review[];
  selectedWork: PortfolioItem[];
}) {
  const [reviews] = useState<Review[]>(initialReviews);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);

  const showreelId = 'Tvzynkzv_y4';
  const embedUrl = `https://www.youtube.com/embed/${showreelId}`;
  const [videoThumbnail, setVideoThumbnail] = useState(`https://img.youtube.com/vi/${showreelId}/maxresdefault.jpg`);

  const businessPillars = SERVICE_PILLARS.filter((p) => p.forBusiness);

  return (
    <Layout>
      {/* 1. Hero — centered editorial headline + concave photo gallery, in the Nhyira style */}
      <section className="bg-white text-navy-900">
        <div className="mx-auto max-w-[1100px] px-6 pb-10 pt-28 text-center sm:pt-24">
          <motion.h1
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="mx-auto max-w-3xl text-navy-900 [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.45rem, 4.8vw, 3.85rem)', lineHeight: 1.08 }}
          >
            <motion.span variants={fadeInUp} className="block font-serif font-normal tracking-[-0.01em]">
              Photography, film
            </motion.span>
            <motion.span variants={fadeInUp} className="block font-sans font-semibold tracking-[-0.03em]">
              and live production.
            </motion.span>
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="mx-auto mt-5 max-w-md text-xs leading-relaxed text-gray-500 sm:text-[13px]"
          >
            For weddings
            <span aria-hidden="true" className="mx-1.5 inline-block h-px w-7 align-middle bg-gold-200" />
            brands and events, told through photography, film and live production.
          </motion.p>

          <motion.div initial="hidden" animate="visible" variants={fadeInUp} className="mt-7 flex justify-center">
            <Link
              href="/contact"
              className="group inline-flex min-h-[46px] items-center gap-3 whitespace-nowrap rounded-full bg-navy-900 py-1.5 pl-6 pr-1.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-navy-800 sm:text-sm"
            >
              <span>Start a Project</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 text-white transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </motion.div>
        </div>

        {/* Concave gallery strip, rolling continuously to the left — real portfolio
            photos, all seven slots. The track is the same 7-panel sequence
            twice back to back, sliding exactly half its width so the loop is
            seamless; the curve transforms cycle every 7 cards, so the wave
            itself appears to scroll along with the photos. */}
        {selectedWork.length > 0 && (() => {
          const panelCount = GALLERY_TRANSFORMS.length;
          const n = selectedWork.length;
          const basePanels = Array.from({ length: panelCount }, (_, index) => {
            let photoIndex = index % n;
            // The track is this sequence twice back to back, so slot 0 of the
            // second copy sits right next to the last slot of the first copy —
            // if both landed on the same photo (guaranteed once panelCount > n
            // and panelCount divides evenly by n) the loop reads as "restarting"
            // instead of continuing. Re-point the last slot to the photo
            // furthest away in the cycle (not just "the next one"), so the
            // repeat it's forced into isn't sitting next to its other copy.
            if (index === panelCount - 1 && n > 1 && photoIndex === 0) {
              photoIndex = Math.floor(n / 2);
            }
            return { kind: 'photo' as const, work: selectedWork[photoIndex] };
          });
          const trackPanels = [...basePanels, ...basePanels];

          return (
            <div className="relative w-full overflow-hidden py-4 sm:py-6">
              <div
                className="animate-gallery-scroll flex w-max items-center"
                style={{ perspective: '2600px', perspectiveOrigin: '50% 50%' }}
              >
                {trackPanels.map((panel, i) => {
                  const slot = i % panelCount;
                  const t = GALLERY_TRANSFORMS[slot];
                  const heightClass = GALLERY_HEIGHT_CLASSES[slot];
                  const key = `${i}-${panel.work.id}`;

                  return (
                    <div
                      key={key}
                      style={{ transform: `rotateY(${t.rotateYDeg}deg) translateZ(${t.translateZPx}px)` }}
                      // Spacing is a trailing margin (not a flex `gap`) so every
                      // panel — including the last of each copy — occupies the
                      // exact same width-plus-gap share. That makes the track's
                      // total width an exact multiple of one copy's width, so
                      // translateX(-50%) lands precisely on the seam with no jump.
                      className={`group relative shrink-0 w-[150px] sm:w-[200px] lg:w-[235px] mr-4 sm:mr-5 overflow-hidden rounded-2xl bg-navy-100 ${heightClass} transition-transform duration-200 hover:brightness-105`}
                    >
                      <Link href={`/portfolio/${panel.work.id}`} className="block h-full w-full">
                        <Image
                          src={panel.work.imageUrls[0]}
                          alt={`${panel.work.title} by Brain Works Studio Africa`}
                          fill
                          sizes="235px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        {panel.work.type === 'videography' && (
                          <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm">
                            <Play className="h-3 w-3 translate-x-[1px] fill-white" />
                          </span>
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3 text-left opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                          <p className="truncate font-sans text-xs font-semibold text-white">{panel.work.title}</p>
                          <p className="truncate text-[11px] text-white/80">{panel.work.category || panel.work.type}</p>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* 3-column editorial pillars with hairline dividers */}
        <div className="mx-auto max-w-[1060px] px-6 pb-16 pt-8 lg:px-10 lg:pb-24">
          <div className="grid grid-cols-1 divide-y divide-gold-100 md:grid-cols-3 md:divide-x md:divide-y-0">
            {HERO_PILLARS.map((pillar) => (
              <div key={pillar.title} className="px-4 py-6 text-center md:px-8 md:py-2">
                <h2 className="font-sans text-base font-semibold tracking-tight text-navy-900">{pillar.title}</h2>
                <p className="mx-auto mt-2.5 max-w-[260px] text-xs leading-relaxed text-gray-500">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. What We Do */}
      <section className="py-24 sm:py-28 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          {/* Real portfolio frames fanned along a shallow arch above the heading */}
          {selectedWork.length > 1 && (
            <div className="relative mx-auto mb-4 hidden h-[200px] w-full max-w-[900px] sm:block">
              <svg
                viewBox="0 0 900 260"
                preserveAspectRatio="xMidYMax meet"
                className="absolute inset-0 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <circle cx={ARC_CX} cy={ARC_CY} r={ARC_R} fill="none" stroke="#E6DAC8" strokeWidth="1.5" strokeDasharray="2 8" strokeLinecap="round" />
              </svg>
              {selectedWork.slice(0, 6).map((work, index) => {
                const pos = ARC_POSITIONS[index];
                if (!pos) return null;
                return (
                  <div
                    key={work.id}
                    className="absolute overflow-hidden rounded-xl border-[3px] border-white shadow-lg"
                    style={{
                      left: `${pos.leftPct}%`,
                      top: `${pos.topPct}%`,
                      width: `${5.6 * pos.scale}rem`,
                      height: `${7.1 * pos.scale}rem`,
                      transform: `translate(-50%, -50%) rotate(${pos.rotate}deg)`,
                    }}
                  >
                    <Image
                      src={work.imageUrls[0]}
                      alt={`${work.title} — ${work.category || work.type} by Brain Works Studio Africa`}
                      fill
                      sizes="140px"
                      className="object-cover"
                    />
                  </div>
                );
              })}
            </div>
          )}

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={staggerContainer}
            className="max-w-3xl mb-14"
          >
            <motion.span variants={fadeInUp} className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold block mb-4">
              What We Do
            </motion.span>
            <motion.h2 variants={fadeInUp} className="font-serif text-3xl sm:text-5xl font-bold text-navy-900 tracking-tight">
              What we shoot, edit and stream.
            </motion.h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICE_PILLARS.map((pillar, index) => (
              <ImageCard
                key={pillar.slug}
                index={index}
                href={pillar.href}
                image={pillar.image}
                imageAlt={`${pillar.name} by Brain Works Studio Africa`}
                title={pillar.name}
                summary={pillar.summary}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Selected Work — masonry "story cards", intro block flows as the first column item */}
      {selectedWork.length > 0 && (
        <section className="py-24 sm:py-28 bg-navy-950 text-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              <div className="mb-6 break-inside-avoid">
                <h2 className="font-serif text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl">
                  Selected Work
                </h2>
                <p className="mt-6 max-w-xs text-white/60">
                  Recent shoots, start to finish. Open one to see the full set.
                </p>
                <Link
                  href="/portfolio"
                  className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/20 py-2 pl-6 pr-2 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-white/5"
                >
                  All Work
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>

              {selectedWork.map((work, index) => {
                const year = new Date(work.createdAt).getFullYear();
                return (
                  <MotionCard
                    key={work.id}
                    index={index}
                    accent={false}
                    className="mb-6 break-inside-avoid overflow-hidden rounded-3xl bg-gold-50 text-navy-900"
                  >
                    <Link href={`/portfolio/${work.id}`} className="block">
                      <div className="relative aspect-[3/4] overflow-hidden">
                        <Image
                          src={work.imageUrls[0]}
                          alt={`${work.title} — ${work.category} by Brain Works Studio Africa`}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/10 via-40% to-black/20" />
                        {/* Fades the photo into the cream footer below instead of a hard seam */}
                        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-gold-50 to-transparent" />
                        <div className="absolute inset-x-5 top-5 flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-gold-300">{work.category || work.type}</p>
                            <h3 className="mt-1 font-serif text-xl font-bold leading-tight text-white">{work.title}</h3>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-[10px] uppercase tracking-wider text-white/50">Year</p>
                            <p className="text-sm font-bold text-white">{year}</p>
                            <p className="mt-2 text-[10px] uppercase tracking-wider text-white/50">Type</p>
                            <p className="text-sm font-bold capitalize text-white">{work.type}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between px-5 py-4">
                        <div className="flex items-baseline gap-2">
                          <span className="font-serif text-3xl font-bold">{String(work.imageUrls.length).padStart(2, '0')}</span>
                          <span className="text-xs leading-tight text-navy-900/60">
                            Frames
                            <br />in this story
                          </span>
                        </div>
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                          <ArrowUpRight className="h-4 w-4" />
                        </span>
                      </div>
                    </Link>
                  </MotionCard>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 6. Why BWSA */}
      <section className="py-24 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div className="lg:col-span-4">
            <span className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold block mb-4">Why BWSA</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight">
              What you get when you book us.
            </h2>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {WHY_BWSA.map((item, index) => (
              <MotionCard key={item.title} index={index} lift={4} className="rounded-xl border border-gray-100 bg-slate-50 p-6 hover:bg-white">
                <div className="flex gap-4">
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-gold-100 text-gold-600 transition-[transform,background-color,color] duration-500 group-hover:rotate-[360deg] group-hover:bg-gold-500 group-hover:text-white">
                    <Check className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-navy-900">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-gray-600">{item.description}</p>
                  </div>
                </div>
              </MotionCard>
            ))}
          </div>
        </div>
      </section>

      {/* 6b. How It Works */}
      <section className="py-24 sm:py-28 bg-navy-950 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14">
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-gold-300 font-semibold block mb-4">How It Works</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight mb-6">
              From the first message to the final gallery.
            </h2>
            <p className="text-gray-400 leading-relaxed mb-12 max-w-md">
              Every project moves through the same four steps, whether it&rsquo;s a social shoot or a full commercial production.
            </p>

            <div className="relative">
              <div className="absolute left-5 top-2 bottom-2 w-px bg-white/10" aria-hidden="true" />
              <div className="space-y-10">
                {HOW_IT_WORKS.map((item, index) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="relative flex gap-6 pl-0"
                  >
                    <span className="relative z-10 flex h-10 w-10 flex-none items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-white">
                      {item.step}
                    </span>
                    <div className="pt-1.5">
                      <h3 className="text-lg font-bold text-white">{item.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-gray-400">{item.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {selectedWork[0] && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7 }}
              className="relative h-80 min-h-full w-full overflow-hidden rounded-3xl lg:h-auto"
            >
              <Image
                src={selectedWork[0].imageUrls[0]}
                alt={`${selectedWork[0].title} by Brain Works Studio Africa`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>
          )}
        </div>
      </section>

      {/* 7. Services for Business (with showreel) */}
      <section className="py-24 sm:py-28 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Filmstrip frame: perforation dots above/below the showreel, like a real strip of film */}
          <div className="rounded-3xl bg-navy-950 p-3 shadow-xl">
            <div className="mb-3 flex justify-between px-1" aria-hidden="true">
              {Array.from({ length: 16 }).map((_, i) => (
                <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/15" />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSelectedVideo(embedUrl)}
              className="group relative aspect-video w-full overflow-hidden rounded-xl bg-slate-200"
              aria-label="Play the BWSA showreel"
            >
              <Image
                src={videoThumbnail}
                alt="BWSA showreel"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                onError={() => {
                  if (videoThumbnail.includes('maxresdefault')) {
                    setVideoThumbnail(`https://img.youtube.com/vi/${showreelId}/hqdefault.jpg`);
                  } else {
                    setVideoThumbnail('/hero1.jpg');
                  }
                }}
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 shadow-lg">
                  <Play className="ml-1 h-6 w-6 fill-navy-900 text-navy-900" />
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-black/70 to-transparent p-4">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-white/90">Watch the Showreel</span>
              </div>
            </button>
            <div className="mt-3 flex justify-between px-1" aria-hidden="true">
              {Array.from({ length: 16 }).map((_, i) => (
                <span key={i} className="h-1.5 w-1.5 rounded-full bg-white/15" />
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold block mb-4">For Business</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight mb-6">
              Production for brands and organisations.
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Corporate films, commercials, branded content, social media content, live streaming and photography —
              planned around your audience and delivered for every platform you publish on.
            </p>
            <ul className="space-y-3 mb-10">
              {businessPillars.map((pillar) => (
                <li key={pillar.slug}>
                  <Link href={pillar.href} className="group flex items-center justify-between border-b border-gray-200 pb-3 text-navy-900 hover:text-gold-700">
                    <span className="font-medium">{pillar.name}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/contact">
              <Button className="rounded-full bg-navy-900 hover:bg-navy-800 px-8 py-6 font-semibold">
                Get a Quote
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Testimonials */}
      {reviews.length > 0 && (
        <section className="py-24 sm:py-28 bg-white">
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-100px' }}
              variants={staggerContainer}
              className="text-center mb-16"
            >
              <motion.span variants={fadeInUp} className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold block mb-4">
                Client Reviews
              </motion.span>
              <motion.h2 variants={fadeInUp} className="font-serif text-3xl sm:text-5xl font-bold text-navy-900 tracking-tight">
                What Clients Say
              </motion.h2>
              <motion.div variants={fadeInUp} className="mt-6 flex justify-center">
                <GoogleRatingBadge showReviewers />
              </motion.div>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reviews.slice(0, 6).map((review, index) => (
                <MotionCard key={review.id} index={index} className="rounded-2xl">
                  <Card className="relative h-full border border-gray-100 shadow-sm bg-white rounded-2xl">
                    <span aria-hidden="true" className="pointer-events-none absolute right-5 top-2 font-serif text-7xl leading-none text-gold-100 transition-[transform,color] duration-500 group-hover:-translate-y-1 group-hover:text-gold-200">
                      &rdquo;
                    </span>
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-4">
                        {review.clientImage ? (
                          <Image
                            src={review.clientImage}
                            alt={review.clientName}
                            width={56}
                            height={56}
                            className="w-14 h-14 rounded-full object-cover flex-shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-gold-600 flex items-center justify-center flex-shrink-0">
                            <span className="text-white font-bold text-xl">{review.clientName.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg font-bold text-navy-900 truncate">{review.clientName}</CardTitle>
                          <p className="text-sm text-gray-500 truncate">{review.serviceType}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-1 mb-4" aria-label={`${review.rating} out of 5 stars`}>
                        {[...Array(5)].map((_, i) => (
                          <motion.span
                            key={i}
                            initial={{ opacity: 0, scale: 0, rotate: -90 }}
                            whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.3 + (index % 3) * 0.09 + i * 0.08, type: 'spring', stiffness: 260, damping: 14 }}
                          >
                            <Star className={`h-4 w-4 ${i < review.rating ? 'fill-gold-500 text-gold-500' : 'text-gray-300'}`} />
                          </motion.span>
                        ))}
                      </div>
                      <p className="text-gray-700 leading-relaxed">&ldquo;{review.reviewText}&rdquo;</p>
                      {review.adminResponse && (
                        <div className="mt-5 p-4 bg-slate-50 rounded-xl border-l-4 border-gold-500">
                          <p className="text-xs font-bold text-gold-600 mb-1 uppercase tracking-wider">Our Response</p>
                          <p className="text-sm text-gray-700">{review.adminResponse}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </MotionCard>
              ))}
            </div>

            {/* More, quoted from the real Google Business listing (excludes
                reviews left by BWSA's own team) */}
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {GOOGLE_QUOTES.map((quote, index) => (
                <MotionCard key={quote.name} index={index} accent={false} className="rounded-2xl border border-gray-100 bg-slate-50 p-6">
                  <GoogleG className="h-5 w-5" />
                  <p className="mt-3 text-sm leading-relaxed text-gray-700">&ldquo;{quote.text}&rdquo;</p>
                  <p className="mt-4 text-sm font-bold text-navy-900">{quote.name}</p>
                </MotionCard>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 10. About BWSA */}
      <section className="py-24 sm:py-28 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone-100">
            <Image src="/charles.jpg" alt="The Brain Works Studio Africa team at work" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-[0.25em] text-gold-600 font-semibold block mb-4">About BWSA</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900 tracking-tight mb-6">
              From photography studio to creative production company.
            </h2>
            <p className="text-gray-600 leading-relaxed mb-5">
              Brain Works Studio Africa started with a camera and a love for people&rsquo;s stories. Today we&rsquo;re a
              production company based in Accra, bringing together directors, cinematographers, photographers, editors and
              live-production crew.
            </p>
            <p className="text-gray-600 leading-relaxed mb-8">
              We believe visual storytelling should solve a communication problem — not simply look good.
            </p>
            <Link href="/about">
              <Button variant="outline" className="rounded-full border-navy-900 px-8 py-6 font-semibold text-navy-900 hover:bg-navy-900 hover:text-white">
                Our Story
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Final CTA */}
      <section className="relative pb-28 pt-28 sm:pt-52 lg:pt-60 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-950 overflow-hidden">
        {/* Fanned photo arc, real portfolio work, desktop only */}
        {selectedWork.length > 0 && (
          <div className="pointer-events-none absolute left-1/2 top-0 hidden -translate-x-1/2 sm:block" aria-hidden="true">
            {FAN_POSITIONS.map((pos, index) => {
              const work = selectedWork[index % selectedWork.length];
              return (
                <div
                  key={index}
                  className="absolute h-24 w-20 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10 lg:h-32 lg:w-24"
                  style={{ transform: `translate(${pos.x}px, ${pos.y}px) rotate(${pos.rotate}deg)` }}
                >
                  <Image src={work.imageUrls[0]} alt="" fill sizes="120px" className="object-cover" />
                </div>
              );
            })}
          </div>
        )}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="relative z-10 max-w-4xl mx-auto text-center px-6 lg:px-8"
        >
          <motion.h2 variants={fadeInUp} className="font-serif text-4xl sm:text-6xl font-bold text-white mb-6 tracking-tight">
            Tell us what
            <span className="block mt-2 text-gold-300">you&rsquo;re shooting.</span>
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-lg text-gray-300 mb-8 max-w-2xl mx-auto font-light leading-relaxed">
            Tell us what you need and we&rsquo;ll come back with ideas, availability and a quote within one business day.
          </motion.p>
          <motion.div variants={fadeInUp} className="mb-4 flex justify-center">
            <RotatingBadge text="Book a Session" href="/booking" tone="light" />
          </motion.div>
          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/contact" className="w-full sm:w-auto">
              <Button size="lg" className="group w-full sm:w-auto bg-white text-navy-900 hover:bg-gray-100 text-base font-bold py-3 pl-10 pr-3 rounded-full">
                Start a Project
                <span className="ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-navy-900/10 transition-transform group-hover:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Button>
            </Link>
            <Link href="/booking" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="group w-full sm:w-auto bg-transparent border-2 border-white/30 text-white hover:text-white hover:bg-white/10 text-base font-bold py-3 pl-10 pr-3 rounded-full"
              >
                Book a Session
                <span className="ml-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition-transform group-hover:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {selectedVideo && <VideoPlayer videoSrc={selectedVideo} onClose={() => setSelectedVideo(null)} />}
    </Layout>
  );
}
