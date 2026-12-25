import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { SITE } from '@/lib/constants';
import { generateMeta } from '@/lib/seo';
import { getPublicEvents, getPublishedArticles, getHeroSlides, getCarouselPhotos, getTestimonials, getImpactStats } from '@/lib/firebase/queries';
import { formatDate, toPlainText } from '@/lib/utils/format';
import { resolveHost } from '@/lib/utils/eventAudience';
import EventPoster from '@/components/public/EventPoster';
import NextEventNote from '@/components/public/NextEventNote';
import HeroSlideshow from '@/components/public/HeroSlideshow';
import TestimonialsCarousel from '@/components/public/TestimonialsCarousel';
import MostLikedCarousel from '@/components/public/MostLikedCarousel';

export const revalidate = 300; // ISR: regenerate every 5 minutes

export const metadata: Metadata = generateMeta({
  title: `${SITE.shortName}: Service Above Self`,
  description: SITE.description,
  path: '/',
});

const pillars = [
  {
    image: '/media/albums/rotary-day-of-service/photo_0006.jpg',
    alt: 'Volunteers in blue Rotary shirts plating hot meals in a community kitchen',
    title: 'Community service',
    description: 'We cook and serve meals, clean up parks and run donation drives across New York City, and support projects abroad.',
  },
  {
    image: '/media/albums/gala-2026/photo_0006.jpg',
    alt: 'Two guests raising a toast at the 2026 gala',
    title: 'Professional growth',
    description: 'Meet people from other industries, learn from Rotary mentors and practise leading by running real projects.',
  },
  {
    image: '/media/albums/nyc-pride-2026/photo_0004.jpg',
    alt: 'Rotary District 7230 members holding a banner at the 2026 NYC Pride March',
    title: 'Global fellowship',
    description: 'You join a worldwide network of Rotaract clubs, and friendships that cross borders and cultures.',
  },
];

const joinSteps = [
  { title: 'Come as a guest', description: `Drop in on a meeting, ${SITE.meetingSchedule.charAt(0).toLowerCase()}${SITE.meetingSchedule.slice(1)}. No invitation needed.` },
  { title: 'Get to know us', description: 'Come to a few meetings and events, and have a short orientation.' },
  { title: 'Become a member', description: 'Apply, pay your annual dues and be welcomed in at an induction.' },
];

export default async function HomePage() {
  const [events, articles, heroSlides, carouselPhotos, testimonials, impactStats] = await Promise.all([
    getPublicEvents(),
    getPublishedArticles(),
    getHeroSlides(),
    getCarouselPhotos(10),
    getTestimonials(),
    getImpactStats(),
  ]);

  // Does the carousel have any community-liked photos yet?
  const hasLikes = carouselPhotos.some((p) => (p.likes ?? 0) > 0);

  // Our own events come first and partner events top up the remainder, so a
  // district conference never outranks our own service work. getPublicEvents
  // already filters isPublic, so only public events reach here.
  const now = new Date().toISOString();
  const upcomingEvents = events
    .filter((e) => e.date >= now)
    .sort((a, b) => {
      const aOurs = resolveHost(a) === 'rotaract' ? 0 : 1;
      const bOurs = resolveHost(b) === 'rotaract' ? 0 : 1;
      if (aOurs !== bOurs) return aOurs - bOurs;
      return a.date.localeCompare(b.date);
    });
  const [nextEvent, ...laterEvents] = upcomingEvents;
  const alsoComing = laterEvents.slice(0, 4);
  // A quiet calendar shouldn't look like a quiet club: show what just happened.
  const recentEvents = events
    .filter((e) => e.date < now && e.imageURL && resolveHost(e) === 'rotaract')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);
  // Take the 3 most recent articles
  const recentArticles = articles.slice(0, 3);
  return (
    <>
      {/* JSON-LD Organization Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: SITE.name,
            alternateName: SITE.shortName,
            url: SITE.url,
            email: SITE.email,
            address: {
              '@type': 'PostalAddress',
              streetAddress: '216 East 45th Street',
              addressLocality: 'New York',
              addressRegion: 'NY',
              postalCode: '10017',
              addressCountry: 'US',
            },
            sameAs: [
              SITE.social.instagram,
              SITE.social.linkedin,
              SITE.social.facebook,
            ],
            description: SITE.description,
            parentOrganization: {
              '@type': 'Organization',
              name: 'Rotary International',
              url: 'https://www.rotary.org',
            },
          }),
        }}
      />

      {/* Hero */}
      <section aria-label="Hero" className="relative flex min-h-[100svh] items-end overflow-hidden bg-gray-950">
        <HeroSlideshow slides={heroSlides} />

        <div className="container-page relative z-10 grid w-full gap-10 pb-24 pt-32 sm:pb-10 lg:grid-cols-[1fr_300px] lg:items-end lg:gap-16 lg:pb-16">
          <div className="max-w-2xl">
            <h1 className="font-display text-5xl font-extrabold leading-[1.02] tracking-tight text-white text-balance sm:text-6xl lg:text-7xl">
              Meet good people. Do good in New York.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/90 sm:text-xl">
              We&apos;re the {SITE.name}: young professionals who serve the city, grow together and become friends.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/membership" className="btn-lg btn-gold">Join the club</Link>
              <Link href="/events" className="btn-lg bg-white/15 text-white backdrop-blur-sm hover:bg-white/25 focus-visible:ring-white">
                See events
              </Link>
            </div>
          </div>

          {nextEvent && <NextEventNote event={nextEvent} />}
        </div>
      </section>

      {/* Impact */}
      <section aria-label="Impact statistics" className="bg-cranberry text-white">
        <dl className="container-page grid grid-cols-2 gap-x-6 gap-y-6 py-8 lg:grid-cols-4">
          {impactStats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-white/85">{stat.label}</dt>
              {/* The value is typed by hand in Site Settings; tolerate a doubled currency sign. */}
              <dd className="font-display text-3xl font-extrabold tabular-nums sm:text-4xl">{stat.value.replace(/^\$+/, '$')}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Events */}
      {(alsoComing.length > 0 || recentEvents.length > 0) && (
        <section aria-labelledby="events-heading" className="section-padding bg-white dark:bg-gray-950">
          <div className="container-page">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="events-heading" className="text-3xl font-display font-bold text-gray-900 dark:text-white sm:text-4xl">
                {alsoComing.length > 0 ? 'Also coming up' : 'What we’ve been up to'}
              </h2>
              <Link href="/events" className="shrink-0 py-2 font-semibold text-brand hover:underline">All events</Link>
            </div>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
              {(alsoComing.length > 0 ? alsoComing : recentEvents).map((event) => (
                <EventPoster key={event.id} event={event} past={alsoComing.length === 0} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* What we do */}
      <section aria-labelledby="pillars-heading" className="section-padding bg-gray-50 dark:bg-gray-900">
        <div className="container-page">
          <h2 id="pillars-heading" className="max-w-xl text-3xl font-display font-bold text-gray-900 dark:text-white sm:text-4xl">
            What you&apos;ll do here
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-8">
            {pillars.map((pillar) => (
              <div key={pillar.title}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800">
                  <Image src={pillar.image} alt={pillar.alt} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                </div>
                <h3 className="mt-5 text-xl font-display font-bold text-gray-900 dark:text-white">{pillar.title}</h3>
                <p className="mt-2 leading-relaxed text-gray-600 dark:text-gray-400">{pillar.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonial */}
      {testimonials.length > 0 && (
        <section aria-label="Member testimonials" className="section-padding bg-white dark:bg-gray-950">
          <div className="container-page">
            <TestimonialsCarousel testimonials={testimonials} />
          </div>
        </section>
      )}

      {/* ── Community Favourites / Photo Gallery ── */}
      <section className="section-padding bg-gray-50 dark:bg-gray-900">
        <div className="container-page">
          <div className="mb-10">
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-gray-900 dark:text-white">
              {hasLikes ? 'Photos members love' : 'Life at Rotaract NYC'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-3 max-w-xl">
              {hasLikes
                ? 'The top-liked photos voted by our members'
                : 'Snapshots from our events, service projects, and fellowship activities'}
            </p>
          </div>

          {carouselPhotos.length > 0 ? (
            <MostLikedCarousel photos={carouselPhotos} hasLikes={hasLikes} />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className={`rounded-2xl ${i === 0 ? 'md:col-span-2 md:row-span-2' : ''} ${i === 3 ? 'md:col-span-2' : ''}`}>
                  <div className={`${i === 0 ? 'aspect-square' : 'aspect-[4/3]'} w-full bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-2xl`} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      {/* Recent News */}
      {recentArticles.length > 0 && (
        <section aria-labelledby="news-heading" className="section-padding bg-white dark:bg-gray-950">
          <div className="container-page">
            <div className="flex items-center justify-between mb-10">
              <h2 id="news-heading" className="text-3xl sm:text-4xl font-display font-bold text-gray-900 dark:text-white">News and stories</h2>
              <Link href="/news" className="shrink-0 py-2 font-semibold text-brand hover:underline">All news</Link>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              {recentArticles.map((article) => (
                <Link
                  key={article.id}
                  href={`/news/${article.slug}`}
                  className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cranberry-500 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-gray-950"
                >
                  {/* Cover image or placeholder — mirrors /news so the two
                      listings of the same articles don't disagree. Every
                      published article currently has a coverImage; the
                      homepage was the only place ignoring it. */}
                  <div className="relative aspect-[3/2] rounded-2xl bg-gradient-to-br from-cranberry-100 to-cranberry-50 dark:from-cranberry-900/20 dark:to-cranberry-950/30 flex items-center justify-center overflow-hidden">
                    {article.coverImage ? (
                      <Image
                        src={article.coverImage}
                        alt={article.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    ) : (
                      <svg aria-hidden="true" className="w-10 h-10 text-cranberry-300 dark:text-cranberry-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                      </svg>
                    )}
                  </div>
                  <div className="pt-4">
                    <p className="mb-1 text-sm text-gray-600 dark:text-gray-400">
                      {[article.category, article.publishedAt && formatDate(article.publishedAt)].filter(Boolean).join(', ')}
                    </p>
                    <h3 className="font-display font-bold text-gray-900 dark:text-white group-hover:text-brand transition-colors line-clamp-2">{article.title}</h3>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{article.excerpt}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How to join. The footer carries the "Become a member" button right below. */}
      <section aria-labelledby="join-heading" className="section-padding bg-gray-50 dark:bg-gray-900">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <h2 id="join-heading" className="text-3xl font-display font-bold text-gray-900 dark:text-white sm:text-4xl">How to join</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Questions first? <Link href="/contact" className="font-semibold text-brand hover:underline">Write to us</Link>.
            </p>
          </div>
          <ol className="grid gap-8 sm:grid-cols-3 sm:gap-6">
            {joinSteps.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden="true" className="font-display text-4xl font-extrabold text-brand">{i + 1}</span>
                <h3 className="mt-2 text-lg font-display font-bold text-gray-900 dark:text-white">{step.title}</h3>
                <p className="mt-1 leading-relaxed text-gray-600 dark:text-gray-400">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
