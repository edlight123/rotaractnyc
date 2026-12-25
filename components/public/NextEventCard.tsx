import Link from 'next/link';
import SafeImage from '@/components/ui/SafeImage';
import { toPlainText } from '@/lib/utils/format';
import { eventDateParts, eventPriceLabel } from '@/lib/utils/eventDisplay';
import type { RotaractEvent } from '@/types';

/** The next event, on the homepage hero: the easiest first step into the club. */
export default function NextEventCard({ event }: { event: RotaractEvent }) {
  const { long } = eventDateParts(event.date);
  const place = event.location?.split(',')[0];
  const price = eventPriceLabel(event);

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex overflow-hidden rounded-2xl bg-white text-gray-900 shadow-2xl shadow-black/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold lg:block"
    >
      {event.imageURL && (
        <div className="relative w-28 shrink-0 bg-cranberry-900 lg:aspect-[16/10] lg:w-auto">
          <SafeImage src={event.imageURL} alt="" fill sizes="(max-width: 1024px) 112px, 340px" className="object-cover" />
        </div>
      )}
      <div className="min-w-0 p-4 lg:p-5">
        <p className="text-sm font-semibold text-cranberry">Next up: {long}</p>
        <h2 className="mt-1 line-clamp-2 font-display text-lg font-bold leading-snug group-hover:underline">{toPlainText(event.title)}</h2>
        <p className="mt-1 text-sm text-gray-600">{[event.time, place].filter(Boolean).join(', ')}</p>
        {price && <p className="mt-1 text-sm font-semibold">{price}</p>}
      </div>
    </Link>
  );
}
