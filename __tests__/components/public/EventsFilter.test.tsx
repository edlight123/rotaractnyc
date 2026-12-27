/**
 * @jest-environment jsdom
 */

import '@testing-library/jest-dom';
import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import EventsFilter from '@/components/public/EventsFilter';
import type { RotaractEvent } from '@/types';

function evt(over: Partial<RotaractEvent>): RotaractEvent {
  const future = new Date(Date.now() + 30 * 864e5).toISOString();
  return {
    id: 'e1',
    title: 'Event',
    slug: 'event',
    description: '',
    date: future,
    time: '6:00 PM',
    location: 'New York, NY',
    type: 'free',
    isPublic: true,
    status: 'published',
    createdAt: future,
    ...over,
  } as RotaractEvent;
}

describe('EventsFilter host chips', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  const events = [
    evt({ id: 'a', title: 'Our Supper', slug: 'our-supper', host: 'rotaract' }),
    evt({ id: 'b', title: 'District Conference', slug: 'district', host: 'rotary', hostName: 'District 7230' }),
    evt({ id: 'c', title: 'Hunger Project Gala', slug: 'thp', host: 'community', hostName: 'The Hunger Project' }),
  ];

  it('renders all three bucket chips', () => {
    render(<EventsFilter events={events} />);
    expect(screen.getByRole('button', { name: 'Rotaract NYC' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rotary & District' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Community & Partner' })).toBeInTheDocument();
  });

  it('shows every event by default', () => {
    render(<EventsFilter events={events} />);
    expect(screen.getByRole('heading', { name: 'Our Supper' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'District Conference' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hunger Project Gala' })).toBeInTheDocument();
  });

  it('seeds the filter from ?host=community', () => {
    window.history.replaceState(null, '', '/events?host=community');
    render(<EventsFilter events={events} />);
    expect(screen.getByRole('heading', { name: 'Hunger Project Gala' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Our Supper' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'District Conference' })).not.toBeInTheDocument();
  });

  it('ignores an unknown ?host= value', () => {
    window.history.replaceState(null, '', '/events?host=nonsense');
    render(<EventsFilter events={events} />);
    expect(screen.getByRole('heading', { name: 'Our Supper' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'District Conference' })).toBeInTheDocument();
  });

  it('treats an event with no host as a Rotaract event', () => {
    window.history.replaceState(null, '', '/events?host=rotaract');
    render(<EventsFilter events={[evt({ id: 'z', title: 'Legacy Event', slug: 'legacy' })]} />);
    expect(screen.getByRole('heading', { name: 'Legacy Event' })).toBeInTheDocument();
  });

  it('shows a host badge on partner events only', () => {
    render(<EventsFilter events={events} />);
    expect(screen.getByText('The Hunger Project')).toBeInTheDocument();
    expect(screen.getByText('District 7230')).toBeInTheDocument();
  });
});

describe('the "Free" filter', () => {
  it('includes our free service events, not partner events with an unknown price', () => {
    render(
      <EventsFilter
        events={[
          evt({ id: 's', title: 'Neighborhood Supper', slug: 'supper', type: 'service', host: 'rotaract' }),
          evt({ id: 'p', title: 'District Dinner', slug: 'dinner', type: 'service', host: 'rotary', externalUrl: 'https://example.org/dinner' }),
        ]}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Free' }));
    expect(screen.getByRole('heading', { name: 'Neighborhood Supper' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'District Dinner' })).not.toBeInTheDocument();
  });
});

describe('the "Free" badge and partner events', () => {
  const ticketedPartner = evt({
    id: 'thp',
    title: 'Hunger Project Fall Event',
    slug: 'thp-fall',
    type: 'paid',
    host: 'community',
    hostName: 'The Hunger Project',
    externalUrl: 'https://thp.org/events/fall-event/',
  });

  /** Scope to the card itself — the type-filter chips also read "Free". */
  function card(container: HTMLElement, slug: string) {
    const el = container.querySelector(`a[href="/events/${slug}"]`);
    if (!el) throw new Error(`no card for ${slug}`);
    return within(el as HTMLElement);
  }

  // We have no idea what a partner charges. The old fallback badge asserted
  // "Free" for any non-free event without pricing, which on a ticketed
  // partner event is an outright false claim.
  it('does not claim a ticketed partner event is free', () => {
    const { container } = render(<EventsFilter events={[ticketedPartner]} />);
    expect(card(container, 'thp-fall').queryByText('Free')).not.toBeInTheDocument();
    expect(card(container, 'thp-fall').getByText('The Hunger Project')).toBeInTheDocument();
  });

  it('still shows Free for one of our own non-free events without pricing', () => {
    const { container } = render(
      <EventsFilter events={[evt({ id: 'o', title: 'Our Service Day', slug: 'ours', type: 'service' })]} />,
    );
    expect(card(container, 'ours').getByText('Free')).toBeInTheDocument();
  });
});

describe('quiet and busy calendars', () => {
  const past = (id: string) =>
    evt({ id, title: `Past ${id}`, slug: `past-${id}`, date: new Date(Date.now() - 10 * 864e5).toISOString() });

  it('fills a quiet month with recent events', () => {
    render(<EventsFilter events={[evt({ id: 'n', title: 'Next', slug: 'next' }), past('one')]} />);
    expect(screen.getByRole('heading', { name: 'Recent events' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Past one' })).toBeInTheDocument();
  });

  it('keeps past events out of the way when four are coming up', () => {
    const four = ['a', 'b', 'c', 'd'].map((id) => evt({ id, title: `Up ${id}`, slug: id }));
    render(<EventsFilter events={[...four, past('one')]} />);
    expect(screen.queryByRole('heading', { name: 'Past one' })).not.toBeInTheDocument();
  });
});
