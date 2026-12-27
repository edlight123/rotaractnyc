import { dedupeDues, pickDuesRecord, quoteDues } from '@/lib/utils/dues';

const cycle = { startDate: '2026-07-01', amountProfessional: 9000, amountStudent: 7000 };
const pro = (extra: object) => quoteDues({ memberType: 'professional', ...extra }, cycle);

describe('quoteDues', () => {
  it('charges the full year before January 1', () => {
    expect(pro({ joinedAt: '2026-12-31' })).toEqual({ amount: 9000, fullAmount: 9000, prorated: false });
  });

  it('charges half from January 1', () => {
    expect(pro({ joinedAt: '2027-01-01' }).amount).toBe(4500);
    expect(quoteDues({ memberType: 'student', joinedAt: '2027-03-10' }, cycle).amount).toBe(3500);
  });

  it('goes by approval, not sign-up', () => {
    expect(pro({ approvedAt: '2027-01-05T15:00:00Z' }).amount).toBe(4500);
    expect(pro({ joinedAt: '2026-12-28T15:00:00Z', approvedAt: '2027-01-05T15:00:00Z' }).amount).toBe(4500);
  });

  it('keeps long-standing members at the full price when activated late', () => {
    expect(pro({ joinedAt: '2022-01-01', approvedAt: '2027-02-01T15:00:00Z' }).amount).toBe(9000);
  });

  it('uses the New York date on New Year’s Eve', () => {
    expect(pro({ approvedAt: '2027-01-01T03:00:00Z' }).amount).toBe(9000);
    expect(pro({ approvedAt: '2027-01-01T06:00:00Z' }).amount).toBe(4500);
  });

  it('goes back to the full price the next year', () => {
    const next = { ...cycle, startDate: '2027-07-01' };
    expect(quoteDues({ approvedAt: '2027-02-01T15:00:00Z', joinedAt: '2027-02-01T15:00:00Z' }, next).amount).toBe(9000);
  });

  it('charges in full when there is no date', () => {
    expect(pro({}).amount).toBe(9000);
  });

  it('ignores the sign-up date, which the person signing up controls', () => {
    expect(pro({ createdAt: '2027-02-01T15:00:00Z' } as object).amount).toBe(9000);
  });
});

describe('duplicate records', () => {
  const unpaid = { memberId: 'a', cycleId: 'c', status: 'UNPAID' };
  const paid = { memberId: 'a', cycleId: 'c', status: 'PAID' };

  it('counts the paid record, in either order', () => {
    expect(pickDuesRecord([unpaid, paid])).toBe(paid);
    expect(pickDuesRecord([paid, unpaid])).toBe(paid);
  });

  it('keeps one per member and year', () => {
    const other = { memberId: 'b', cycleId: 'c', status: 'UNPAID' };
    const lastYear = { memberId: 'a', cycleId: 'old', status: 'UNPAID' };
    expect(dedupeDues([unpaid, paid, other, lastYear])).toEqual([paid, other, lastYear]);
  });
});
