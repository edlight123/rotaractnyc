import { formatCurrency, formatDate } from '@/lib/utils/format';

describe('formatCurrency', () => {
  it('keeps whole dollars short', () => expect(formatCurrency(9000)).toBe('$90'));
  it('always shows two digits when there are cents', () => {
    expect(formatCurrency(213050)).toBe('$2,130.50');
    expect(formatCurrency(5)).toBe('$0.05');
  });
});

describe('formatDate', () => {
  it('shows a plain date as that same day, whatever the time zone', () => {
    expect(formatDate('2026-12-01')).toBe('December 1, 2026');
  });
  it('still reads full timestamps', () => {
    expect(formatDate('2026-12-15T17:00:00Z')).toBe('December 15, 2026');
  });
});
