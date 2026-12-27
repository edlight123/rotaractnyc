import { SITE } from '@/lib/constants';
import { getCurrentRotaryYear } from '@/lib/utils/rotaryYear';
import type { DuesPaymentStatus } from '@/types';

export type DuesMemberType = 'professional' | 'student';

export interface DuesQuote {
  /** What the member owes, in cents. */
  amount: number;
  /** The full-year price, in cents. */
  fullAmount: number;
  /** True when the member joined in the second half of the year and pays half. */
  prorated: boolean;
}

interface CycleLike {
  startDate?: string;
  amountProfessional?: number;
  amountStudent?: number;
}

/** The year the dues year starts in: 2026 for 2026-2027. */
function startYearOf(cycle?: CycleLike | null): number {
  const start = /^(\d{4})-/.exec(cycle?.startDate ?? '')?.[1];
  return Number(start ?? getCurrentRotaryYear().split('-')[0]);
}

/** Calendar date in New York. Date-only values are kept as written. */
function joinDay(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const raw = typeof (value as any)?.toDate === 'function' ? (value as any).toDate() : value;
  const date = new Date(raw as any);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
}

/**
 * What a member owes for a dues year. Anyone who joins on or after January 1
 * pays half for that first year; everyone else pays in full. A member with no
 * date on file pays in full. `createdAt` is never used: people create their own
 * sign-up record, so it can't be trusted to set a price.
 *
 * Joining means being approved, so someone who signs up in December and is
 * approved in January pays half. A long-standing member whose account is only
 * activated in the spring still has an older `joinedAt`, and pays in full.
 */
export function quoteDues(
  member: { memberType?: string; joinedAt?: unknown; approvedAt?: unknown },
  cycle?: CycleLike | null,
): DuesQuote {
  const fullAmount = member.memberType === 'student'
    ? cycle?.amountStudent ?? SITE.dues.student
    : cycle?.amountProfessional ?? SITE.dues.professional;
  const startYear = startYearOf(cycle);
  const joinedAt = joinDay(member.joinedAt);
  const alreadyMember = !!joinedAt && joinedAt < `${startYear}-07-01`;
  const joined = joinDay(member.approvedAt) ?? joinedAt;
  const prorated = !alreadyMember && !!joined && joined >= `${startYear + 1}-01-01`;
  return { amount: prorated ? Math.round(fullAmount / 2) : fullAmount, fullAmount, prorated };
}

export function isDuesSettled(status?: DuesPaymentStatus | string): boolean {
  return status === 'PAID' || status === 'PAID_OFFLINE' || status === 'WAIVED';
}

/**
 * The record that counts when a member has more than one for the same year.
 * Reminders used to save records the payment step couldn't find, so some
 * members have an unpaid copy next to the paid one. Settled always wins.
 */
export function pickDuesRecord<T extends { status?: string }>(records: T[]): T | undefined {
  return records.find((r) => isDuesSettled(r.status)) ?? records[0];
}

/** Keep one record per member and dues year. */
export function dedupeDues<T extends { memberId?: string; cycleId?: string; status?: string }>(records: T[]): T[] {
  const groups = new Map<string, T[]>();
  records.forEach((r, i) => {
    const key = r.memberId ? `${r.memberId}|${r.cycleId ?? ''}` : `#${i}`;
    groups.set(key, [...(groups.get(key) ?? []), r]);
  });
  return Array.from(groups.values()).map((g) => pickDuesRecord(g)!);
}
