'use client';

import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { RSVPStatus } from '@/types';

const OPTIONS: { value: RSVPStatus; label: string }[] = [
  { value: 'going', label: 'Going' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'not_going', label: "Can't go" },
];

interface RsvpControlProps {
  value?: RSVPStatus | null;
  onChange: (status: RSVPStatus) => void;
  /** No places left. Someone already going keeps their place. */
  full?: boolean;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * One question, three answers, one of them visibly chosen.
 *
 * Tapping the chosen answer again does nothing. It used to cancel, so a
 * second tap on "Going" quietly gave up the member's place.
 */
export default function RsvpControl({ value, onChange, full, loading, disabled, className }: RsvpControlProps) {
  return (
    <div
      role="group"
      aria-label="Will you be there?"
      aria-busy={loading || undefined}
      className={cn('grid grid-cols-3 gap-1 rounded-xl bg-gray-100 p-1 dark:bg-gray-800', className)}
    >
      {OPTIONS.map((option) => {
        const selected = value === option.value;
        const blocked = option.value === 'going' && !!full && !selected;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            disabled={disabled || loading || blocked}
            onClick={() => !selected && onChange(option.value)}
            className={cn(
              'inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed',
              selected
                ? option.value === 'going'
                  ? 'bg-cranberry text-white'
                  : 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900'
                : 'text-gray-700 hover:bg-white dark:text-gray-300 dark:hover:bg-gray-700',
            )}
          >
            {selected && loading && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            {blocked ? 'Full' : option.label}
          </button>
        );
      })}
    </div>
  );
}
