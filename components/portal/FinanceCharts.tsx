'use client';

import PortalSection from '@/components/portal/PortalSection';
import { formatCurrency } from '@/lib/utils/format';
import type { FinanceSummary } from '@/types';

interface FinanceChartsProps {
  summary: FinanceSummary;
}

export default function FinanceCharts({ summary }: FinanceChartsProps) {
  const maxVal = Math.max(
    ...summary.monthlyBreakdown.map((m) => Math.max(m.income, m.expenses)),
    1,
  );

  return (
    <PortalSection title="Month by month">
      {summary.monthlyBreakdown.length > 0 ? (
        <div className="space-y-3">
          {summary.monthlyBreakdown.map((m) => (
            <div key={m.month} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600 dark:text-gray-400 font-medium w-16 sm:w-20">{m.month}</span>
                <div className="flex gap-4">
                  <span className="text-emerald-700 dark:text-emerald-400">+{formatCurrency(m.income)}</span>
                  <span className="text-gray-700 dark:text-gray-300">-{formatCurrency(m.expenses)}</span>
                </div>
              </div>
              <div className="flex gap-1 h-3">
                <div
                  className="bg-emerald-600 rounded-l"
                  style={{ width: `${(m.income / maxVal) * 50}%` }}
                />
                <div
                  className="bg-gray-400 dark:bg-gray-500 rounded-r"
                  style={{ width: `${(m.expenses / maxVal) * 50}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-600 dark:text-gray-400">Each month appears here once you record income or an expense.</p>
      )}

      {summary.monthlyBreakdown.length > 0 && (
      <div className="mt-6 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-600 rounded" />
          <span className="text-xs text-gray-600 dark:text-gray-400">Income</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gray-400 dark:bg-gray-500 rounded" />
          <span className="text-xs text-gray-600 dark:text-gray-400">Expenses</span>
        </div>
      </div>
      )}
    </PortalSection>
  );
}
