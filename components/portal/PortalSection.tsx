import { cn } from '@/lib/utils/cn';
import type { ReactNode } from 'react';

interface PortalSectionProps {
  title: string;
  description?: ReactNode;
  /** Right-aligned control for the whole section. */
  action?: ReactNode;
  children?: ReactNode;
  id?: string;
  className?: string;
}

/**
 * PortalSection: one titled block on a portal page. The white fill separates
 * it from the page, so it carries no outline and no rule under the heading.
 */
export default function PortalSection({ title, description, action, children, id, className }: PortalSectionProps) {
  return (
    <section id={id} className={cn('p-card p-5 sm:p-6 scroll-mt-20', className)}>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-2xl">
          <h2 className="font-display text-lg font-bold text-gray-900 dark:text-white">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </section>
  );
}
