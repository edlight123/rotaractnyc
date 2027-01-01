import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import HeroSection from '@/components/public/HeroSection';
import { SITE } from '@/lib/constants';
import { generateMeta } from '@/lib/seo';
import { getImpactStats } from '@/lib/firebase/queries';

export const metadata: Metadata = generateMeta({
  title: 'About',
  description: `Learn about ${SITE.name}: our mission, vision, and impact.`,
  path: '/about',
});

/** Rotary International's seven areas of focus. */
const focusAreas = [
  'Peacebuilding and conflict prevention',
  'Disease prevention and treatment',
  'Water, sanitation and hygiene',
  'Maternal and child health',
  'Basic education and literacy',
  'Community economic development',
  'Environment',
];

const photos = [
  { src: '/media/about/supper-kitchen.jpg', alt: 'A volunteer carving the main course in the kitchen before a neighborhood supper' },
  { src: '/media/albums/pickleball-2025/photo_0029.jpg', alt: 'Members and friends together at the 2025 pickleball social' },
  { src: '/media/albums/gala-2026/photo_0004.jpg', alt: 'Three guests at the 2026 gala' },
];

export default async function AboutPage() {
  const impactStats = await getImpactStats();

  return (
    <>
      <HeroSection
        title="Service above self, in New York City"
        subtitle="We develop young leaders through service, professional development and global fellowship."
        image="/media/albums/nyc-pride-2026/photo_0004.jpg"
        imagePosition="50% 40%"
      />

      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page grid gap-5 sm:gap-8 lg:grid-cols-2 lg:gap-16">
          <h2 className="font-display text-3xl font-bold leading-tight text-gray-900 text-balance dark:text-white sm:text-4xl">
            A club of young professionals who show up for the city and for each other
          </h2>
          <div className="space-y-5 text-lg leading-relaxed text-gray-600 dark:text-gray-400">
            <p>
              The {SITE.name} is part of Rotary International and sponsored by {SITE.sponsor}. Membership is generally open to
              adults, and most new members join in the {SITE.ageRange} range.
            </p>
            <p>
              We meet every month, and our next location will be announced soon. Our members come from many countries,
              industries and walks of life.
            </p>
            <p className="flex flex-wrap gap-x-6 gap-y-2 text-base font-semibold">
              <Link href="/leadership" className="py-1 text-brand hover:underline">Meet the board</Link>
              <Link href="/events" className="py-1 text-brand hover:underline">Come to an event</Link>
            </p>
          </div>
        </div>
        <div className="container-page mt-8 grid sm:mt-14 grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
          {photos.map((photo, i) => (
            <div key={photo.src} className={`relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800 ${i === 0 ? 'col-span-2 md:col-span-1' : ''}`}>
              <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section aria-label="Impact statistics" className="bg-cranberry text-white">
        <dl className={`container-page grid gap-4 py-6 sm:gap-6 sm:py-10 ${impactStats.length === 3 ? 'grid-cols-3' : 'grid-cols-2 lg:grid-cols-4'}`}>
          {impactStats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-white/85">{stat.label}</dt>
              <dd className="font-display text-2xl font-extrabold tabular-nums sm:text-4xl">{stat.value.replace(/^\$+/, '$')}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page grid gap-6 sm:gap-10 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div>
            <h2 className="font-display text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">What we work on</h2>
            <p className="mt-2 text-lg sm:mt-4 text-gray-600 dark:text-gray-400">
              Our projects follow Rotary&apos;s seven areas of focus, shared by clubs around the world.
            </p>
          </div>
          <ul className="space-y-2 font-display text-lg sm:space-y-3 font-bold text-gray-900 dark:text-white sm:text-2xl">
            {focusAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
