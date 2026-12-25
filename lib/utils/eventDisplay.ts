import { formatCurrency } from '@/lib/utils/format';
import { isExternallyRegistered } from '@/lib/utils/eventAudience';
import type { RotaractEvent } from '@/types';

/**
 * Calendar parts for an event, always in New York time so the server (UTC) and
 * the visitor's browser agree. Date-only strings carry no time zone and are
 * read as the calendar day they name.
 */
export function eventDateParts(date: string) {
  const d = new Date(date);
  const timeZone = /^\d{4}-\d{2}-\d{2}$/.test(date) ? 'UTC' : 'America/New_York';
  const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-US', { timeZone, ...o });
  return {
    day: part({ day: 'numeric' }),
    month: part({ month: 'short' }),
    weekday: part({ weekday: 'short' }),
    year: part({ year: 'numeric' }),
    long: part({ weekday: 'long', month: 'long', day: 'numeric' }),
  };
}

/**
 * Short price line for a card, or null when we don't know.
 * We never know what a partner host charges, so we never claim "Free" for them.
 */
export function eventPriceLabel(event: RotaractEvent, now = new Date()): string | null {
  if (isExternallyRegistered(event)) return event.type === 'free' ? 'Free' : null;
  const guest = event.pricing?.guestPrice;
  if (!guest) return event.type === 'paid' ? (event.pricing ? 'Free' : 'Ticketed') : 'Free';
  const { earlyBirdPrice, earlyBirdDeadline, memberPrice } = event.pricing!;
  if (earlyBirdPrice != null && earlyBirdDeadline && new Date(earlyBirdDeadline) > now) {
    return `Early bird ${formatCurrency(earlyBirdPrice)}`;
  }
  const base = formatCurrency(guest);
  if (event.memberPriceHidden) return event.memberDiscountAvailable ? `${base}, members save` : base;
  if (memberPrice === 0) return `${base}, free for members`;
  if (memberPrice != null && memberPrice < guest) return `${base}, members ${formatCurrency(memberPrice)}`;
  return base;
}
