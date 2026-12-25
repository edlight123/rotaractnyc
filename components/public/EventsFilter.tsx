'use client';

import { useState, useMemo } from 'react';
import EventPoster from '@/components/public/EventPoster';
import { cn } from '@/lib/utils/cn';
import { localMediaUrl } from '@/lib/media/localMedia';
import { eventPriceLabel } from '@/lib/utils/eventDisplay';
import { HOST_LABELS, resolveHost } from '@/lib/utils/eventAudience';
import type { RotaractEvent, EventType, EventHost } from '@/types';

const typeLabels: Record<EventType | 'all', string> = {
  all: 'All',
  free: 'Free',
  paid: 'Ticketed',
  service: 'Service',
  hybrid: 'Hybrid',
};

/** "Free" means free to attend, whatever kind of event it is, to match the price on the card. */
const matchesType = (e: RotaractEvent, type: EventType | 'all') =>
  type === 'all' || (type === 'free' ? eventPriceLabel(e) === 'Free' : e.type === type);

/** Whether we hold a copy of the picture, so it will load. */
const hasPicture = (e: RotaractEvent) => Boolean(localMediaUrl(e.imageURL)?.startsWith('/'));

const HOSTS = ['rotaract', 'rotary', 'community'] as const;
const GRID = 'grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6';

interface EventsFilterProps {
  events: RotaractEvent[];
  /**
   * Initial host bucket, resolved from ?host= on the server.
   *
   * Deliberately a prop rather than a useSearchParams() call: reading search
   * params in a client component forces its Suspense boundary to render the
   * fallback during SSR, which would strip every event card out of the server
   * HTML and replace the listing with a skeleton flash.
   */
  initialHost?: EventHost | 'all';
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'min-h-[40px] shrink-0 rounded-lg px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cranberry-500',
        active
          ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700',
      )}
    >
      {children}
    </button>
  );
}

export default function EventsFilter({ events, initialHost = 'all' }: EventsFilterProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<EventType | 'all'>('all');
  const [hostFilter, setHostFilter] = useState<EventHost | 'all'>(initialHost);
  const [timeTab, setTimeTab] = useState<'upcoming' | 'past'>('upcoming');

  const now = useMemo(() => new Date(), []);

  // Only offer types that would return something.
  const types = useMemo(() => {
    return (['free', 'paid', 'service', 'hybrid'] as const).filter((t) => events.some((e) => matchesType(e, t)));
  }, [events]);

  const { upcoming, past } = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matches = events.filter((e) => {
      const matchSearch =
        !q ||
        (e.title || '').toLowerCase().includes(q) ||
        (e.description || '').toLowerCase().includes(q) ||
        (e.tags || []).some((t) => t.toLowerCase().includes(q));
      // Independent of type: "whose event is it" vs "what does it cost".
      return (
        matchSearch &&
        matchesType(e, typeFilter) &&
        (hostFilter === 'all' || resolveHost(e) === hostFilter)
      );
    });
    const time = (e: RotaractEvent) => new Date(e.date).getTime();
    // Collapse each recurring series to one card. Lists are already sorted, so
    // the one kept is the soonest upcoming (or most recent past).
    const collapse = (list: RotaractEvent[]) => {
      const seen = new Set<string>();
      return list.filter((e) => {
        if (!e.isRecurring) return true;
        const key = e.recurrenceParentId || e.id;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };
    return {
      upcoming: collapse(matches.filter((e) => new Date(e.date) >= now).sort((a, b) => time(a) - time(b))),
      past: collapse(matches.filter((e) => new Date(e.date) < now).sort((a, b) => time(b) - time(a))),
    };
  }, [events, search, typeFilter, hostFilter, now]);

  const shown = timeTab === 'upcoming' ? upcoming : past;
  const filtering = Boolean(search) || typeFilter !== 'all' || hostFilter !== 'all';
  // A quiet month shouldn't look like an empty club.
  // Events with a picture go first here; the Past tab still lists every one by date.
  const pictured = past.filter(hasPicture);
  const recent = timeTab === 'upcoming' && upcoming.length < 4 ? (pictured.length >= 4 ? pictured : past).slice(0, 4) : [];

  const clear = () => {
    setSearch('');
    setTypeFilter('all');
    setHostFilter('all');
  };

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex rounded-xl bg-gray-100 p-1 dark:bg-gray-800 md:w-60" role="group" aria-label="When">
          {(['upcoming', 'past'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={timeTab === tab}
              onClick={() => setTimeTab(tab)}
              className={cn(
                'min-h-[40px] flex-1 rounded-lg px-4 text-sm font-semibold capitalize transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cranberry-500',
                timeTab === tab
                  ? 'bg-white text-gray-900 shadow-sm dark:bg-gray-950 dark:text-white'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white',
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="relative md:w-80">
          <svg aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events"
            aria-label="Search events"
            className="min-h-[48px] w-full rounded-xl bg-gray-100 pl-10 pr-4 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-cranberry-500 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* One row, scrolls sideways on phones */}
      <div className="-mx-4 mt-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <div className="flex w-max items-center gap-2 py-1">
          <div className="flex gap-2" role="group" aria-label="Type of event">
            <Chip active={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>{typeLabels.all}</Chip>
            {types.map((t) => (
              <Chip key={t} active={typeFilter === t} onClick={() => setTypeFilter(t)}>{typeLabels[t]}</Chip>
            ))}
          </div>
          <span aria-hidden="true" className="mx-1 h-5 w-px bg-gray-300 dark:bg-gray-700" />
          <div className="flex gap-2" role="group" aria-label="Who is hosting">
            {HOSTS.map((h) => (
              // Press again to clear, so this axis doesn't need its own "All".
              <Chip key={h} active={hostFilter === h} onClick={() => setHostFilter(hostFilter === h ? 'all' : h)}>
                {HOST_LABELS[h]}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      {timeTab === 'upcoming' && shown.length === 1 ? (
        <div className="mt-8">
          <EventPoster event={shown[0]} featured />
        </div>
      ) : shown.length > 0 ? (
        <div className={cn(GRID, 'mt-8')}>
          {shown.map((event) => (
            <EventPoster key={event.id} event={event} past={timeTab === 'past'} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl bg-gray-50 px-6 py-12 text-center dark:bg-gray-900">
          <p className="font-display text-lg font-bold text-gray-900 dark:text-white">
            {filtering ? 'No events match your filters.' : timeTab === 'upcoming' ? 'Nothing on the calendar yet.' : 'No past events found.'}
          </p>
          {filtering ? (
            <button type="button" onClick={clear} className="mt-3 min-h-[40px] text-sm font-semibold text-brand hover:underline">
              Clear filters
            </button>
          ) : (
            timeTab === 'upcoming' && (
              <p className="mt-2 text-gray-600 dark:text-gray-400">New events are added every month.</p>
            )
          )}
        </div>
      )}

      {recent.length > 0 && (
        <div className="mt-20">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-3xl font-display font-bold text-gray-900 dark:text-white">Recent events</h2>
            <button type="button" onClick={() => { setTimeTab('past'); window.scrollTo({ top: 0 }); }} className="min-h-[40px] text-sm font-semibold text-brand hover:underline">
              See all past events
            </button>
          </div>
          <div className={cn(GRID, 'mt-6')}>
            {recent.map((event) => (
              <EventPoster key={event.id} event={event} past />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
