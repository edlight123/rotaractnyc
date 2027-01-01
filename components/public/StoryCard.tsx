import Link from 'next/link';
import SafeImage from '@/components/ui/SafeImage';
import { coverImage } from '@/lib/media/covers';
import { cn } from '@/lib/utils/cn';
import { formatDate } from '@/lib/utils/format';
import type { Article } from '@/types';

interface StoryCardProps {
  article: Article;
  /** Wide layout for the lead story. */
  featured?: boolean;
}

export default function StoryCard({ article, featured = false }: StoryCardProps) {
  const cover = coverImage(article.coverImage);
  const Heading = featured ? 'h2' : 'h3';
  return (
    <Link
      href={`/news/${article.slug}`}
      className={cn(
        'group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cranberry-500 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-gray-950',
        featured
          ? 'lg:grid lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-12'
          : 'max-sm:grid max-sm:grid-cols-[7.5rem_1fr] max-sm:gap-4',
      )}
    >
      <div className={cn('relative overflow-hidden rounded-2xl bg-cranberry-900', featured ? 'aspect-[16/10]' : 'aspect-square self-start sm:aspect-[3/2]')}>
        {cover && (
          <SafeImage
            src={cover}
            alt=""
            fill
            priority={featured}
            sizes={featured ? '(max-width: 1024px) 100vw, 60vw' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'}
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          />
        )}
      </div>
      <div className={featured ? 'pt-4 sm:pt-5 lg:pt-0' : 'min-w-0 sm:pt-4'}>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {[article.category, article.publishedAt && formatDate(article.publishedAt)].filter(Boolean).join(', ')}
        </p>
        <Heading
          className={cn(
            'mt-1 font-display font-bold leading-snug text-gray-900 text-balance group-hover:text-brand dark:text-white',
            featured ? 'text-2xl sm:text-3xl lg:text-4xl' : 'text-lg sm:text-xl',
          )}
        >
          {article.title}
        </Heading>
        <p className={cn('mt-2 leading-relaxed text-gray-600 dark:text-gray-400', featured ? 'line-clamp-3 lg:text-lg' : 'line-clamp-2 max-sm:mt-1 max-sm:text-sm sm:line-clamp-3')}>{article.excerpt}</p>
      </div>
    </Link>
  );
}
