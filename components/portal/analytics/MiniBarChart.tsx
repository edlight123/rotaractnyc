interface BarData {
  label: string;
  value: number;
  max: number;
  color?: string;
}

/** Horizontal bars with the count spelled out, one per row. */
export default function MiniBarChart({ data }: { data: BarData[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-gray-600 dark:text-gray-400">Nothing to show yet.</p>;
  }

  return (
    <ul className="space-y-5">
      {data.map((d) => {
        const pct = d.max > 0 ? Math.round((d.value / d.max) * 100) : 0;
        return (
          <li key={d.label}>
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="font-medium text-gray-900 dark:text-white">{d.label}</span>
              <span className="tabular-nums text-gray-600 dark:text-gray-400">
                {d.value} of {d.max} ({pct}%)
              </span>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: d.color || '#9B1B30' }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
