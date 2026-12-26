import Link from 'next/link';
import SafeImage from '@/components/ui/SafeImage';
import { coverImage, coverPosition } from '@/lib/media/covers';
import { cn } from '@/lib/utils/cn';
import { toPlainText } from '@/lib/utils/format';
import { resolveHost } from '@/lib/utils/eventAudience';
import { eventDateParts, eventPriceLabel } from '@/lib/utils/eventDisplay';
import type { RotaractEvent } from '@/types';

/** Stand-in when an event has no picture, or the picture can't load. */
function DrawnPoster({ title }: { title: string }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 flex items-end bg-cranberry-900 p-4 sm:p-5">
      <span className="line-clamp-6 font-display text-xl font-extrabold leading-tight text-white sm:text-2xl">{title}</span>
    </div>
  );
}

/**
 * Poster-first event card: the picture carries the card, the facts sit under
 * it, and nothing is laid over the picture, because many are finished flyers.
 */
export default function EventPoster({
  event,
  past = false,
  featured = false,
}: {
  event: RotaractEvent;
  past?: boolean;
  /** Wide layout with a description, for when one event has the row to itself. */
  featured?: boolean;
}) {
  const date = eventDateParts(event.date);
  const title = toPlainText(event.title);
  const price = past ? null : eventPriceLabel(event);
  const partner = resolveHost(event) !== 'rotaract' ? event.hostName : null;
  const frequency = event.isRecurring ? event.recurrence?.frequency : null;
  const when = past ? date.year : [date.weekday, event.time].filter(Boolean).join(', ');

  return (
    <Link
      href={`/events/${event.slug}`}
      className={cn(
        'group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cranberry-500 focus-visible:ring-offset-4 dark:focus-visible:ring-offset-gray-950',
        featured && 'md:grid md:grid-cols-[3fr_2fr] md:gap-10',
      )}
    >
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl bg-cranberry-900',
          featured ? 'aspect-[4/3] md:aspect-auto md:min-h-[340px]' : 'aspect-[4/5]',
        )}
      >
        {event.imageURL ? (
          <SafeImage
            src={coverImage(event.imageURL)}
            style={{ objectPosition: coverPosition(event.imageURL) }}
            alt=""
            fill
            sizes={featured ? '(max-width: 768px) 100vw, 60vw' : '(max-width: 768px) 50vw, 25vw'}
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
            fallback={<DrawnPoster title={title} />}
          />
        ) : (
          <DrawnPoster title={title} />
        )}
      </div>
      <div className={cn('flex gap-3', featured ? 'pt-4 md:self-center md:pt-0' : 'pt-3')}>
        <p className="w-9 shrink-0 text-center">
          <span className="block text-sm font-semibold leading-tight text-brand">{date.month}</span>
          <span className="block font-display text-2xl font-extrabold leading-none text-gray-900 dark:text-white">{date.day}</span>
        </p>
        <div className="min-w-0">
          <h3
            className={cn(
              'font-display font-bold leading-snug text-gray-900 group-hover:text-brand dark:text-white',
              featured ? 'text-xl md:text-3xl' : 'line-clamp-3',
            )}
          >
            {title}
          </h3>
          {featured && (
            <p className="mt-3 line-clamp-3 text-gray-600 dark:text-gray-400">{toPlainText(event.description)}</p>
          )}
          <p className={cn('text-sm text-gray-600 dark:text-gray-400', featured ? 'mt-3' : 'mt-1')}>
            {when}
            {frequency && !past && <span className="block capitalize">{frequency}</span>}
          </p>
          {event.location && !past && (
            <p className="truncate text-sm text-gray-600 dark:text-gray-400">{event.location.split(',')[0]}</p>
          )}
          {partner && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-700 dark:text-gray-300">
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-azure-500" />
              <span className="truncate">{partner}</span>
            </p>
          )}
          {price && <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">{price}</p>}
        </div>
      </div>
    </Link>
  );
}
