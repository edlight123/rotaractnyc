import Image from 'next/image';
import FollowLinks from '@/components/public/FollowLinks';

/** Hand-picked posts from the club's own Instagram. Each photo opens its post. */
const posts = [
  { code: 'DcIC8pbERvj', image: 'august-supper', alt: 'Volunteers in aprons at the August supper' },
  { code: 'DZfhulrkRuc', image: 'anniversary-cake', alt: 'Members holding a cake with candles at the 30th anniversary gala' },
  { code: 'DXhyfTJEVCI', image: 'harmony-for-change', alt: 'A band on stage at the Harmony for Change concert' },
  { code: 'DVJ7DBNEfuz', image: 'february-kitchen', alt: 'A volunteer slicing meatloaf in the kitchen' },
];

export default function InstagramRow() {
  return (
    <section aria-labelledby="follow-heading" className="section-padding bg-gray-50 dark:bg-gray-900">
      <div className="container-page grid gap-6 sm:gap-8 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-16">
        <div>
          <h2 id="follow-heading" className="font-display text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">Follow along</h2>
          <p className="mt-2 sm:mt-4 text-gray-600 dark:text-gray-400">
            See photos from our suppers, galas and events, and hear about the next one.
          </p>
          <FollowLinks className="mt-4 sm:mt-6" />
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {posts.map((post) => (
            <li key={post.code}>
              <a
                href={`https://www.instagram.com/p/${post.code}/`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${post.alt}, on Instagram`}
                className="group relative block aspect-square overflow-hidden rounded-2xl bg-gray-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cranberry dark:bg-gray-800"
              >
                <Image
                  src={`/media/instagram/${post.image}.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 50vw, 200px"
                  className="object-cover transition-opacity group-hover:opacity-90"
                />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
