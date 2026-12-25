import Image from 'next/image';
import type { RotaractEvent } from '@/types';
import { coverImage } from '@/lib/media/covers';
import { iconFor } from './meta';

interface EventHeroProps {
  event: RotaractEvent;
}

/**
 * Hero banner — fixed aspect ratio with a blurred backdrop so the full image
 * is always visible (object-contain) and never awkwardly cropped, whether
 * it's a wide photo or a portrait event flyer. Falls back to a solid panel with
 * the event-type icon when no image is set.
 */
export default function EventHero({ event }: EventHeroProps) {
  const TypeIcon = iconFor(event.type);
  return (
    <div className="relative w-full min-w-0 -mx-4 sm:mx-0 sm:rounded-2xl aspect-[16/9] overflow-hidden bg-gray-100 dark:bg-gray-800">
      {event.imageURL ? (
        <Image
          src={coverImage(event.imageURL)}
          alt={event.title}
          fill
          sizes="(min-width: 1024px) 680px, 100vw"
          className="object-cover"
          priority
        />
      ) : (
        <div className="absolute inset-0 flex items-end bg-cranberry-900">
          <div className="relative p-6">
            <TypeIcon className="w-14 h-14 text-white/90" aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
}
