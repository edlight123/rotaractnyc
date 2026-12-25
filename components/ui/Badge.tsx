import { cn } from '@/lib/utils/cn';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'cranberry' | 'gold' | 'azure' | 'green' | 'gray' | 'red';
  className?: string;
}

const variants = {
  cranberry: 'text-cranberry-700 dark:text-cranberry-300',
  gold: 'text-gold-900 dark:text-gold-300',
  azure: 'text-azure-900 dark:text-azure-300',
  green: 'text-emerald-700 dark:text-emerald-300',
  gray: 'text-gray-600 dark:text-gray-300',
  red: 'text-red-700 dark:text-red-300',
};

/** A status word in its own colour. No fill, so it never reads as a button. */
export default function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs font-semibold', variants[variant], className)}>
      {children}
    </span>
  );
}
