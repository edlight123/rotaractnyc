import Link from 'next/link';
import { toPlainText } from '@/lib/utils/format';
import { eventDateParts } from '@/lib/utils/eventDisplay';
import type { RotaractEvent } from '@/types';

/**
 * The next event, set as plain type in the homepage hero. No box and no
 * picture: the hero photo is the picture, and a second one competes with it.
 */
export default function NextEventNote({ event }: { event: RotaractEvent }) {
  const { long } = eventDateParts(event.date);
  // Titles are often "Name — description"; the name is enough here.
  const title = toPlainText(event.title).split(/\s+[—–]\s+/)[0];

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group block rounded-lg text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-8 focus-visible:ring-offset-black/60"
    >
      <span className="block text-sm text-white/80">Next event</span>
      <span className="mt-1 block font-display text-xl font-bold leading-snug underline-offset-4 group-hover:underline lg:text-2xl">
        {title}
      </span>
      <span className="mt-1 block text-white/90">{[long, event.time].filter(Boolean).join(', ')}</span>
    </Link>
  );
}
