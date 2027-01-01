import type { Metadata } from 'next';
import Link from 'next/link';
import HeroSection from '@/components/public/HeroSection';
import StoryCard from '@/components/public/StoryCard';
import { generateMeta } from '@/lib/seo';
import { getPublishedArticles } from '@/lib/firebase/queries';

export const revalidate = 300;

export const metadata: Metadata = generateMeta({
  title: 'News',
  description: 'Stay updated with the latest news, stories, and announcements from Rotaract NYC.',
  path: '/news',
});

export default async function NewsPage() {
  const [lead, ...rest] = await getPublishedArticles();

  return (
    <>
      <HeroSection
        title="News and stories"
        subtitle="What we've been doing, and the people we did it with."
        image="/media/albums/nyc-pride-2026/photo_0002.jpg"
        imagePosition="50% 35%"
      />

      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">
          {lead ? (
            <>
              <StoryCard article={lead} featured />
              {rest.length > 0 && (
                <div className="mt-8 grid gap-x-6 gap-y-5 sm:mt-16 sm:gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((article) => (
                    <StoryCard key={article.id} article={article} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-2xl bg-gray-50 px-6 py-12 text-center dark:bg-gray-900">
              <p className="font-display text-lg font-bold text-gray-900 dark:text-white">No stories yet.</p>
              <Link href="/events" className="mt-2 inline-block py-2 font-semibold text-brand hover:underline">See our events</Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
