import { eventDateParts, eventPriceLabel } from '@/lib/utils/eventDisplay';
import type { RotaractEvent } from '@/types';

const event = (over: Partial<RotaractEvent>) => ({ type: 'paid', ...over }) as RotaractEvent;

describe('eventDateParts', () => {
  it('uses New York time for an evening event stored as the next day in UTC', () => {
    expect(eventDateParts('2026-12-31T00:30:00.000Z')).toMatchObject({ month: 'Dec', day: '30' });
  });
  it('reads a date-only string as the day it names', () => {
    expect(eventDateParts('2024-01-01')).toMatchObject({ month: 'Jan', day: '1', year: '2024' });
  });
});

describe('eventPriceLabel', () => {
  const now = new Date('2026-05-01');
  it('never claims a partner event is free unless it is marked free', () => {
    expect(eventPriceLabel(event({ host: 'community', externalUrl: 'https://thp.org/x' }), now)).toBeNull();
  });
  it('says Ticketed when one of our paid events has no price yet', () => {
    expect(eventPriceLabel(event({}), now)).toBe('Ticketed');
  });
  it('shows an early bird price only before its deadline', () => {
    const pricing = { memberPrice: 7500, guestPrice: 7500, earlyBirdPrice: 6500, earlyBirdDeadline: '2026-05-22' };
    expect(eventPriceLabel(event({ pricing }), now)).toMatch(/^Early bird \$65/);
    expect(eventPriceLabel(event({ pricing }), new Date('2026-06-01'))).toMatch(/^\$75/);
  });
  it('does not reveal a hidden member price', () => {
    const e = event({ pricing: { guestPrice: 5000 } as RotaractEvent['pricing'], memberPriceHidden: true, memberDiscountAvailable: true });
    expect(eventPriceLabel(e, now)).toMatch(/^\$50(\.00)?, members save$/);
  });
});
