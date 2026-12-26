'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  Clock,
  MapPin,
  Users,
  Repeat,
  Check,
  Ticket,
} from 'lucide-react';
import { coverImage, coverPosition } from '@/lib/media/covers';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import RsvpControl from '@/components/portal/RsvpControl';
import { cn } from '@/lib/utils/cn';
import { formatCurrency, toPlainText } from '@/lib/utils/format';
import type { RotaractEvent, RSVPStatus, EventType } from '@/types';


const typeBadge: Record<EventType, 'green' | 'gold' | 'azure' | 'cranberry'> = {
  free: 'green',
  paid: 'gold',
  service: 'azure',
  hybrid: 'cranberry',
};

/** Date-only values are calendar days, not midnight UTC (which is the evening before in New York). */
function formatEventDay(d: string) {
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T12:00:00` : d);
  return {
    month: date.toLocaleDateString('en-US', { month: 'short' }),
    day: date.getDate(),
    weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
  };
}

function recurrenceLabel(freq?: string): string | null {
  switch (freq) {
    case 'daily':
      return 'Daily';
    case 'weekly':
      return 'Weekly';
    case 'biweekly':
      return 'Biweekly';
    case 'monthly':
      return 'Monthly';
    default:
      return null;
  }
}

export interface EventCardProps {
  event: RotaractEvent;
  /** `list` = horizontal scannable row (default); `grid` = vertical card. */
  variant?: 'grid' | 'list';
  /** The current viewer's RSVP status for this event, if any. */
  myRsvp?: RSVPStatus;
  /** This event's RSVP/purchase action is in flight. */
  loading?: boolean;
  /** Any RSVP action across the list is in flight (disables secondary buttons). */
  anyLoading?: boolean;
  /** Event date is in the past — renders a recap link instead of RSVP actions. */
  isPast?: boolean;
  /** Stagger index for the entrance animation. */
  index?: number;
  onRSVP?: (status: RSVPStatus) => void;
  onPurchase?: (ticketType?: 'member' | 'guest') => void;
}

/**
 * EventCard — the single event card used across the portal Events views.
 *
 * Accessible by design: a stretched <Link> overlay (z-10) makes the whole
 * card navigate to the event, while RSVP/ticket actions sit above it (z-20)
 * and handle their own clicks — no nested-button `stopPropagation` hacks.
 */
export default function EventCard({
  event,
  variant = 'list',
  myRsvp,
  loading = false,
  anyLoading = false,
  isPast = false,
  index = 0,
  onRSVP,
  onPurchase,
}: EventCardProps) {
  const d = formatEventDay(event.date);
  const paid = (event.type === 'paid' || event.type === 'hybrid') && !!event.pricing;
  const spots = event.capacity ? Math.max(0, event.capacity - (event.attendeeCount ?? 0)) : null;
  const now = new Date();
  const hasEarlyBird =
    event.pricing?.earlyBirdPrice != null &&
    !!event.pricing?.earlyBirdDeadline &&
    new Date(event.pricing.earlyBirdDeadline) > now;
  const recurLabel =
    (event.isRecurring || event.recurrenceParentId) && event.recurrence
      ? recurrenceLabel(event.recurrence.frequency)
      : null;
  const href = `/portal/events/${event.id}`;
  const isGrid = variant === 'grid';

  /* ── Date / image block ──────────────────────────────────────────────── */
  const dateBlock = (
    <div
      className={
        isGrid ? 'relative w-full shrink-0 overflow-hidden' : 'relative md:w-52 shrink-0 overflow-hidden'
      }
    >
      {event.imageURL ? (
        <div className={isGrid ? 'relative h-44 w-full' : 'relative h-40 md:h-full w-full'}>
          <Image
            src={coverImage(event.imageURL)}
            style={{ objectPosition: coverPosition(event.imageURL) }}
            alt={event.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 bg-white dark:bg-gray-900 rounded-xl px-3 py-2 text-center">
            <p className="text-xs font-bold text-brand leading-none">{d.month}</p>
            <p className="text-xl font-display font-bold text-gray-900 dark:text-white leading-tight">
              {d.day}
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`${
            isGrid ? 'h-44' : 'h-32 md:h-full min-h-[8rem]'
          } bg-cranberry-900 flex flex-col items-center justify-center gap-0.5 text-white`}
        >
          <p className="text-xs font-bold opacity-90">{d.weekday}</p>
          <p className="text-4xl font-display font-extrabold leading-none">{d.day}</p>
          <p className="text-xs font-semibold opacity-90">{d.month}</p>
        </div>
      )}
    </div>
  );

  /* ── Price, in words ─────────────────────────────────────────────────── */
  const pricing = paid ? event.pricing : null;
  const price = (cents: number) => (cents === 0 ? 'Free' : formatCurrency(cents));
  const tiers = pricing?.tiers ?? [];
  const lowestTier = tiers.length ? Math.min(...tiers.map((t) => t.memberPrice)) : 0;
  const priceLabel = !pricing
    ? 'Free'
    : tiers.length
      ? `From ${price(lowestTier)}`
      : `${price(hasEarlyBird ? pricing.earlyBirdPrice! : pricing.memberPrice)} for members, ${price(pricing.guestPrice)} for guests`;

  /* ── Answer row (z-20, above the stretched link) ─────────────────────── */
  const going = myRsvp === 'going';
  const full = spots === 0;
  const cancelled = event.status === 'cancelled';
  const statusText = pricing
    ? going
      ? 'You have a ticket'
      : full
        ? 'Sold out'
        : myRsvp === 'maybe'
          ? 'You said maybe'
          : 'You need a ticket for this one'
    : going
      ? "You're going"
      : myRsvp === 'maybe'
        ? 'You said maybe'
        : myRsvp === 'not_going'
          ? "You can't make it"
          : full
            ? 'This event is full'
            : 'Will you be there?';

  let answer: React.ReactNode = null;
  if (isPast) {
    answer = (
      <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand">View recap</span>
    );
  } else if (!cancelled) {
    answer = (
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p
          className={cn(
            'inline-flex items-center gap-1.5 text-sm font-semibold',
            going ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-900 dark:text-white',
          )}
        >
          {going && <Check aria-hidden="true" className="h-4 w-4" />}
          {statusText}
        </p>
        {!pricing ? (
          <RsvpControl
            value={myRsvp}
            onChange={(status) => onRSVP?.(status)}
            full={full}
            loading={loading}
            disabled={anyLoading}
            className="relative z-20 w-full sm:w-auto"
          />
        ) : (
          <div className="relative z-20 flex w-full gap-2 sm:w-auto">
            {!going && !full && (
              <Button
                size="sm"
                variant="ghost"
                aria-pressed={myRsvp === 'maybe'}
                disabled={anyLoading}
                onClick={() => onRSVP?.(myRsvp === 'maybe' ? 'not_going' : 'maybe')}
              >
                {myRsvp === 'maybe' ? 'Clear maybe' : 'Maybe'}
              </Button>
            )}
            {tiers.length > 0 ? (
              <Link
                href={href}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-xl bg-cranberry px-4 text-sm font-semibold text-white transition-colors hover:bg-cranberry-800 sm:flex-initial"
              >
                {going || full ? 'View event' : 'Choose a ticket'}
              </Link>
            ) : going && pricing.memberPrice === 0 ? null : (
              <Button
                size="sm"
                variant={going ? 'secondary' : 'primary'}
                loading={loading}
                disabled={anyLoading || full}
                onClick={() => onPurchase?.('member')}
                className="flex-1 sm:flex-initial"
              >
                {going ? 'Buy another ticket' : pricing.memberPrice === 0 ? 'Get free ticket' : 'Buy ticket'}
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }

  /* ── Content column ──────────────────────────────────────────────────── */
  const content = (
    <div className="flex-1 p-5 md:p-6 flex flex-col justify-between gap-4 min-w-0">
      <div>
        {/* Title + badges */}
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <h3 className="text-xl font-display font-bold text-gray-900 dark:text-white group-hover:text-cranberry dark:group-hover:text-cranberry-400 transition-colors">
            {event.title}
          </h3>
          {(event.type === 'service' || event.type === 'hybrid') && (
            <Badge variant={typeBadge[event.type]} className="capitalize">{event.type}</Badge>
          )}
          {event.status === 'draft' && <Badge variant="gray">Draft</Badge>}
          {event.status === 'cancelled' && <Badge variant="red">Cancelled</Badge>}
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 leading-relaxed">
          {toPlainText(event.description)}
        </p>

        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 mt-3 text-sm text-gray-600 dark:text-gray-400">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            {d.weekday}, {d.month} {d.day}, {event.time}
            {event.endTime ? ` – ${event.endTime}` : ''}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-gray-600 dark:text-gray-400" />
              {event.location.split(',')[0]}
            </span>
          )}
          {spots !== null && (
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                spots <= 5 ? 'text-red-700 dark:text-red-400' : spots <= 15 ? 'text-amber-700 dark:text-amber-400' : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              <Users className="w-4 h-4" />
              {spots === 0 ? (pricing ? 'Sold out' : 'Full') : `${spots} spot${spots !== 1 ? 's' : ''} left`}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Ticket aria-hidden="true" className="w-4 h-4" />
            {priceLabel}
          </span>
          {recurLabel && (
            <span className="inline-flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
              <Repeat className="w-4 h-4" />
              {recurLabel}
            </span>
          )}
        </div>
      </div>

      {answer}
    </div>
  );

  return (
    <div
      className="group relative p-card transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 overflow-hidden animate-in fade-in slide-in-from-bottom-2"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'both' }}
    >

      {/* Stretched link overlay — makes the whole card navigable (z-10). */}
      <Link href={href} className="absolute inset-0 z-10" aria-label={`View ${event.title}`} />

      <div className={isGrid ? 'flex flex-col' : 'flex flex-col md:flex-row'}>
        {dateBlock}
        {content}
      </div>
    </div>
  );
}
