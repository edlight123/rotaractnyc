import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  /** The sidebar section this page lives in. Not shown: the sidebar already marks it. */
  eyebrow?: string;
  /** Page title — rendered as the single standardized portal H1. */
  title: ReactNode;
  /** Optional supporting line beneath the title. */
  subtitle?: ReactNode;
  /** Right-aligned actions (buttons, menus). */
  actions?: ReactNode;
  /** Render a back link above the title (detail pages). */
  backHref?: string;
  /** Or a back handler (e.g. router.back()). */
  onBack?: () => void;
  backLabel?: string;
  /** Optional leading icon shown beside the title. */
  icon?: ReactNode;
  className?: string;
}

/**
 * PageHeader — the one header pattern for every portal page.
 *
 * Standardizes the H1 (see DESIGN.md §3)
 * so headers stop drifting in size/weight/color across the portal.
 */
export default function PageHeader({
  title,
  subtitle,
  actions,
  backHref,
  onBack,
  backLabel = 'Back',
  icon,
  className,
}: PageHeaderProps) {
  const showBack = Boolean(backHref || onBack);

  return (
    <header className={cn('space-y-2', className)}>
      {showBack &&
        (backHref ? (
          <Link
            href={backHref}
            className="group inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-cranberry dark:text-gray-400 dark:hover:text-cranberry-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            {backLabel}
          </Link>
        ) : (
          <button
            type="button"
            onClick={onBack}
            className="group inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-cranberry dark:text-gray-400 dark:hover:text-cranberry-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            {backLabel}
          </button>
        ))}

      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 sm:flex-nowrap">
        <div className="flex items-start gap-3 min-w-0">
          {icon && (
            <div className="shrink-0 mt-0.5 w-10 h-10 rounded-xl bg-cranberry-50 dark:bg-cranberry-900/20 text-cranberry dark:text-cranberry-400 flex items-center justify-center">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-gray-900 dark:text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 max-w-2xl leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </header>
  );
}

/**
 * SectionHeader — ranked section headings inside a page. Carries its count so
 * the page reads as an inventory ("Pending approval ·4·"), with an optional
 * "View all" affordance on the right. (docs/PORTAL_DESIGN.md §7)
 */
export function SectionHeader({
  title,
  count,
  action,
  className,
}: {
  title: string;
  count?: number | string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('mb-3 flex items-baseline justify-between gap-3', className)}>
      <h2 className="font-display text-lg font-bold text-gray-900 dark:text-white">
        {title}
        {count !== undefined && (
          <span className="ml-2 text-xs font-normal text-gray-600 dark:text-gray-400 tabular-nums">{count}</span>
        )}
      </h2>
      {action}
    </div>
  );
}
