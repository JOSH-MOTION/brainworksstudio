'use client';

import { motion, Variants } from 'framer-motion';
import Layout from '@/components/Layout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera, Award, Users, MapPin, ShieldCheck, Lightbulb, Clock } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { SITE, VERIFIED_STATS } from '@/lib/site-config';

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut', staggerChildren: 0.1 } },
};

const heroContentVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, type: 'spring', stiffness: 130, damping: 20 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 15, rotateX: 10 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.4, delay: index * 0.08, ease: 'easeOut' },
  }),
  hover: {
    scale: 1.05,
    y: -5,
    transition: { duration: 0.3, type: 'spring', stiffness: 150 },
  },
};

const logoVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: (index: number) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, delay: index * 0.05, ease: 'easeOut' },
  }),
  hover: {
    scale: 1.1,
    transition: { duration: 0.2, type: 'spring', stiffness: 300 },
  },
};

const statVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: (index: number) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, delay: index * 0.08, type: 'spring', stiffness: 110 },
  }),
};

interface Client {
  name: string;
  logo: string;
  category: string;
}


// Add your actual client logos here
const clients: Client[] = [
  { name: 'Modulo', logo: '/modulo.png', category: 'Corporate' },
  { name: 'Codetrain Africa', logo: '/code.png', category: 'Fashion' },
  { name: 'StairCase Restaurant', logo: '/stair.jpg', category: 'Events' },
  { name: 'Mahogany', logo: '/Maho.jpg', category: 'Product' },
  { name: 'gcba', logo: '/gcba.jpg', category: 'Corporate' },
  { name: 'cfa', logo: '/Cfa.jpg', category: 'Events' },
  { name: 'ESC', logo: '/ESC.jpg', category: 'Fashion' },
];

export default function AboutPageClient({ photos = [] }: { photos?: string[] }) {
  const heroPhoto = photos[0];
  const collagePhotos = photos.slice(1, 7);
  const rowPhotos = photos.slice(7, 10);

  const values = [
    { icon: Camera, title: 'Creativity', description: 'Ideas that make the work worth watching.' },
    { icon: Award, title: 'Excellence', description: 'High standards in every frame, cut and delivery.' },
    { icon: ShieldCheck, title: 'Integrity', description: 'Honest advice, clear pricing and promises we keep.' },
    { icon: Lightbulb, title: 'Innovation', description: 'New tools and formats when they serve the story.' },
    { icon: Users, title: 'Collaboration', description: 'We work as one team with our clients.' },
    { icon: Clock, title: 'Reliability', description: 'On time, prepared and accountable on every project.' },
  ];

  // Only verified figures are shown; the section is hidden while the list is empty.
  const stats = VERIFIED_STATS;

  return (
    <Layout>
      {/* Hero Section — full-bleed real studio photography, not a stock/cream panel */}
      <section className="relative h-[60vh] min-h-[420px] w-full overflow-hidden bg-navy-900">
        {heroPhoto && (
          <Image
            src={heroPhoto}
            alt="Brain Works Studio Africa at work"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-navy-900/60 via-navy-900/30 to-navy-900/70" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
          <motion.div variants={heroContentVariants} initial="hidden" animate="visible">
            <h1 className="font-serif text-4xl md:text-6xl font-bold text-white">Our Story</h1>
            <p className="mt-4 text-base md:text-lg text-white/80 max-w-xl mx-auto">{SITE.positioning}</p>
          </motion.div>
        </div>
      </section>

      {/* Our Story — intro copy alongside a real photo collage */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
            <motion.div
              variants={sectionVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              <p className="font-serif text-2xl sm:text-3xl font-semibold leading-snug text-navy-900">
                At Brain Works Studio Africa, we assemble the right creative team for every story — from a single
                social shoot to a full commercial or live broadcast.
              </p>
              <p className="text-gray-600 mt-6 leading-relaxed">
                Founded in 2019, Brain Works Studio Africa began as a small team of passionate photographers
                dedicated to capturing life&rsquo;s most meaningful moments. As our clients&rsquo; needs grew, so
                did we — into video, live streaming, commercial and corporate production, social content and
                post-production.
              </p>
              <p className="text-gray-600 mt-4 leading-relaxed">
                <strong className="text-navy-900">What we believe:</strong> visual storytelling should solve a
                communication problem, not simply look good.
              </p>
              <Link href="/contact" className="inline-block mt-8">
                <Button className="bg-gold-600 hover:bg-gold-700 text-white px-6 py-3 rounded-lg">
                  Get in Touch
                </Button>
              </Link>
            </motion.div>

            {collagePhotos.length > 0 && (
              <motion.div
                variants={sectionVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="grid grid-cols-3 gap-3 auto-rows-[110px] sm:auto-rows-[130px]"
              >
                {collagePhotos.map((src, i) => (
                  <div
                    key={src}
                    className={`relative overflow-hidden rounded-lg bg-gray-100 ${i === 2 ? 'row-span-2' : ''}`}
                  >
                    <Image
                      src={src}
                      alt="Brain Works Studio Africa production work"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 33vw, 20vw"
                    />
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* What we do — mission + vision as one editorial statement */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-600 mb-2">The Mission</p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900 leading-tight">
                We build visual stories that help African brands be remembered.
              </h2>
            </div>
            <div className="space-y-4 text-gray-600 leading-relaxed">
              <p>
                To create powerful visual stories and production experiences that help African brands,
                organisations and people communicate, connect and be remembered.
              </p>
              <p>
                Our vision is to build a respected African creative production company capable of delivering
                world-class work locally and internationally.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Closing photo row */}
      {rowPhotos.length > 0 && (
        <section className="pb-16 sm:pb-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              variants={sectionVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              {rowPhotos.map((src) => (
                <div key={src} className="relative aspect-[4/5] overflow-hidden rounded-lg bg-gray-100">
                  <Image
                    src={src}
                    alt="Brain Works Studio Africa production work"
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                </div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      {/* Values Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold text-navy-900 mb-4">Our Core Values</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              The principles that guide every production and every client we serve.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <Card className="bg-white shadow-sm border border-gold-200 hover:bg-gold-50 transition-colors">
                  <CardContent className="p-6 text-center">
                    <value.icon className="h-10 w-10 mx-auto text-gold-600 mb-4" />
                    <h3 className="text-lg font-semibold text-navy-900 mb-2">{value.title}</h3>
                    <p className="text-gray-600 text-sm">{value.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section — the roster itself now lives on /creatives, where each
          person manages their own photo, bio and socials. This stays a short
          pointer rather than a second, easily-stale copy of the same data. */}
      <section id="team" className="py-16 sm:py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div variants={sectionVariants} initial="hidden" whileInView="visible" viewport={{ once: true }}>
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[0.96] text-navy-900 uppercase">
              A team of
              <br />
              creative storytellers
            </h2>
            <p className="text-gray-600 max-w-lg mx-auto mt-6">
              The photographers, videographers and designers behind Brain Works Studio Africa — each with their
              own profile and portfolio.
            </p>
            <Link href="/creatives" className="inline-block mt-6">
              <Button className="bg-gold-600 hover:bg-gold-700 text-white">Meet our creatives</Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Clients & Partners Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold text-navy-900 mb-4">Trusted By</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We&rsquo;re proud to have worked with amazing brands and businesses across various industries.
            </p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {clients.map((client, index) => (
              <motion.div
                key={client.name}
                custom={index}
                variants={logoVariants}
                whileHover="hover"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <Card className="bg-white border border-gold-200 shadow-sm hover:shadow-md transition-all">
                  <CardContent className="p-6 flex items-center justify-center h-32">
                    <div className="relative w-full h-full flex items-center justify-center">
                      <Image
                        src={client.logo}
                        alt={client.name}
                        fill
                        className="object-contain  hover:grayscale-0 transition-all duration-300"
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                        onError={(e) => {
                          // Fallback to text if image fails
                          e.currentTarget.style.display = 'none';
                          const parent = e.currentTarget.parentElement;
                          if (parent) {
                            parent.innerHTML = `<p class="text-navy-900 font-semibold text-center">${client.name}</p>`;
                          }
                        }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-center mt-8"
          >
            <p className="text-sm text-gray-500">
              And many more amazing clients...
            </p>
          </motion.div>
        </div>
      </section>

      {/* Statistics Section */}
      {stats.length > 0 && (
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold text-navy-900 mb-4">Our Impact</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Numbers that showcase our dedication to excellence.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                custom={index}
                variants={statVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <Card className="bg-white shadow-sm border border-gold-200 text-center">
                  <CardContent className="p-6">
                    <p className="text-2xl font-bold text-navy-900">{stat.value}</p>
                    <p className="text-gray-600 text-sm">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Service Areas Section */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl font-bold text-navy-900 mb-4">Where We Create</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We serve clients across multiple locations, bringing our expertise to you.
            </p>
          </motion.div>
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {['Accra, Ghana', 'Kumasi, Ghana', 'Across West Africa'].map((location, index) => (
              <motion.div
                key={location}
                custom={index}
                variants={cardVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                <Card className="bg-white border border-gold-200 shadow-sm text-center">
                  <CardContent className="p-6">
                    <MapPin className="h-8 w-8 mx-auto text-gold-600 mb-4" />
                    <p className="text-lg font-semibold text-navy-900">{location}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
          <motion.p
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-gray-600 max-w-4xl mx-auto text-center mt-8"
          >
            Within Accra, we regularly shoot in East Legon, Cantonments, Airport Residential
            Area, Osu, Labone, Dzorwulu, Roman Ridge, Ridge, Kaneshie, Dansoman, Achimota,
            Madina, Adenta, Spintex, Tema, Teshie, Nungua, Labadi, and Kasoa — and we travel
            further for destination work in Kumasi, Takoradi, Cape Coast, Tamale, and across
            Ghana, West Africa, and the diaspora.
          </motion.p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 bg-gold-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            variants={sectionVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-3xl font-bold mb-4">Tell us what you&rsquo;re shooting.</h2>
            <p className="text-lg mb-6 max-w-2xl mx-auto">
              Tell us what you&rsquo;re building and we&rsquo;ll assemble the right team for it.
            </p>
            <Link href="/contact">
              <Button className="bg-white text-gold-600 hover:bg-gray-100 px-6 py-3 rounded-lg text-lg">
                Start a Project
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}