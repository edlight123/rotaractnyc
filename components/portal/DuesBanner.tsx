'use client';

import Link from 'next/link';
import { SITE } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils/format';
import type { DuesPaymentStatus } from '@/types';

interface DuesBannerProps {
  status: DuesPaymentStatus;
  cycleName?: string;
  memberType?: 'professional' | 'student';
  className?: string;
}

export default function DuesBanner({ status, cycleName = '2025-2026', memberType, className }: DuesBannerProps) {
  if (status === 'PAID' || status === 'PAID_OFFLINE' || status === 'WAIVED') return null;

  const resolvedType = memberType || 'professional';
  const amount = resolvedType === 'student' ? SITE.dues.student : SITE.dues.professional;

  return (
    <section
      aria-label="Dues reminder"
      className={`flex flex-col items-start justify-between gap-3 rounded-2xl bg-white px-5 py-3.5 dark:bg-gray-900 sm:flex-row sm:items-center ${className || ''}`}
    >
      <div>
        <p className="font-display font-bold leading-snug text-gray-900 dark:text-white">
          Your {cycleName} dues are open
        </p>
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Pay {formatCurrency(amount)} ({resolvedType} rate) to keep your membership active.
        </p>
      </div>
      <Link
        href="/portal/dues"
        className="inline-flex w-full shrink-0 items-center justify-center rounded-xl bg-cranberry px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cranberry-800 sm:w-auto"
      >
        Pay dues
      </Link>
    </section>
  );
}
