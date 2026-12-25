import { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { generateMeta } from '@/lib/seo';
import HeroSection from '@/components/public/HeroSection';
import DonateForm from '@/components/public/DonateForm';

export const metadata = generateMeta({
  title: 'Donate',
  description:
    'Support Rotaract NYC\'s community service projects. Your donation funds food drives, park cleanups, educational programs, and international service initiatives.',
  path: '/donate',
});

export default function DonatePage() {
  return (
    <>
      <HeroSection
        title="Help us show up"
        subtitle="Your gift supports the meals, care kits and service projects our members run in New York City and abroad."
        image="/media/albums/rotary-day-of-service/photo_0002.jpg"
        imagePosition="50% 55%"
      />

      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page grid gap-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <Suspense fallback={<p className="py-12 text-gray-600 dark:text-gray-400">Loading…</p>}>
            <DonateForm bare />
          </Suspense>
          <aside className="space-y-6 lg:pt-1">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-800">
              <Image
                src="/media/gallery/whatsapp/food-pantry/00000118-PHOTO-2024-11-17-06-37-22.jpg"
                alt="Members in aprons after serving at the neighborhood supper"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
            <p className="text-lg leading-relaxed text-gray-600 dark:text-gray-400">
              Every month our members help cook and serve a community meal for neighbors in New York City.
            </p>
            <p className="text-gray-600 dark:text-gray-400">
              Rather give your time? <Link href="/events" className="font-semibold text-brand hover:underline">Join a service day</Link>.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
