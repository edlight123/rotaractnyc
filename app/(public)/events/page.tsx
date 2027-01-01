import type { Metadata } from 'next';
import HeroSection from '@/components/public/HeroSection';
import EventsFilter from '@/components/public/EventsFilter';
import { generateMeta } from '@/lib/seo';
import { getPublicEvents } from '@/lib/firebase/queries';

export const revalidate = 300;

export const metadata: Metadata = generateMeta({
  title: 'Events',
  description: 'Browse upcoming Rotaract NYC events: service projects, meetings, networking mixers, and social gatherings.',
  path: '/events',
});

export default async function EventsPage() {
  // Do not read searchParams here: that makes Next.js rebuild the page from the
  // database on every visit, and leaves no saved copy to show in an outage.
  // EventsFilter picks up ?host= in the browser instead.
  const events = await getPublicEvents();

  return (
    <>
      <HeroSection
        title="Events"
        subtitle="Service days, meetings and socials. Guests are welcome, no membership needed."
        image="/media/albums/pickleball-2025/photo_0029.jpg"
        imagePosition="50% 45%"
      />

      <section className="bg-white pb-12 pt-6 sm:pb-24 sm:pt-10 dark:bg-gray-950">
        <div className="container-page">
          <EventsFilter events={events} />
        </div>
      </section>
    </>
  );
}
