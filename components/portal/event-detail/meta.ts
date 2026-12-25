import type { EventType } from '@/types';
import { PartyPopper, Ticket, HandHeart, Sparkles, CalendarDays, type LucideIcon } from 'lucide-react';

/** Badge colour per event type. */
export const typeColors: Record<string, 'green' | 'cranberry' | 'azure' | 'gold' | 'gray'> = {
  free: 'green',
  paid: 'gold',
  service: 'azure',
  hybrid: 'cranberry',
};

/** Lucide icon shown on the hero when an event has no image. */
export const typeIconComponents: Record<string, LucideIcon> = {
  free: PartyPopper,
  paid: Ticket,
  service: HandHeart,
  hybrid: Sparkles,
};

/** Safe lookups that fall back to the `free`/default styling. */
export const iconFor = (type: EventType): LucideIcon => typeIconComponents[type] || CalendarDays;
export const colorFor = (type: EventType) => typeColors[type] || 'gray';
