'use client';

import Button from '@/components/ui/Button';
import StatCard from '@/components/ui/StatCard';
import NoAccess from '@/components/portal/NoAccess';
import PageHeader from '@/components/portal/PageHeader';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import { apiGet } from '@/hooks/useFirestore';
import { useToast } from '@/components/ui/Toast';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/utils/format';

/**
 * Donors CRM — board, president, treasurer.
 *
 * Aggregates the global `donors` collection (one row per donor email,
 * maintained by the Stripe webhook). For per-event donation breakdowns,
 * see the event detail page's "Donations Received" panel.
 */

interface DonorRow {
  id: string;
  name: string;
  email: string;
  totalDonatedCents: number;
  totalDonationCount: number;
  lastDonationDate: string;
  lastDonationAmountCents: number;
  createdAt: string;
}

interface DonorsSummary {
  donorCount: number;
  totalRaisedCents: number;
  totalDonationCount: number;
}

const ALLOWED_ROLES = ['board', 'president', 'treasurer'];

function giftDate(iso: string): string {
  if (!iso || isNaN(new Date(iso).getTime())) return 'No date';
  return formatDate(iso, { month: 'short' });
}

function exportCsv(rows: DonorRow[]) {
  const headers = ['Name', 'Email', 'Total Donated', 'Donation Count', 'Last Donation', 'Last Amount', 'First Seen'];
  const lines = [headers.join(',')];
  for (const d of rows) {
    const cells = [
      d.name,
      d.email,
      (d.totalDonatedCents / 100).toFixed(2),
      String(d.totalDonationCount),
      d.lastDonationDate || '',
      (d.lastDonationAmountCents / 100).toFixed(2),
      d.createdAt || '',
    ].map((v) => {
      const s = String(v ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    });
    lines.push(cells.join(','));
  }
  const csv = lines.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `donors-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function DonorsPage() {
  const { member } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);
  const [donors, setDonors] = useState<DonorRow[]>([]);
  const [summary, setSummary] = useState<DonorsSummary | null>(null);
  const [search, setSearch] = useState('');

  const hasAccess = !!member && ALLOWED_ROLES.includes(member.role);

  useEffect(() => {
    if (!member) return; // wait for auth resolution
    if (!hasAccess) { setForbidden(true); setLoading(false); return; }
    apiGet('/api/portal/donors')
      .then((data) => {
        setDonors(Array.isArray(data?.donors) ? data.donors : []);
        if (data?.summary) setSummary(data.summary);
      })
      .catch((err: any) => {
        toast(err?.message || 'Failed to load donors', 'error');
        setForbidden(true);
      })
      .finally(() => setLoading(false));
  }, [member, hasAccess, toast]);

  if (loading) {
    return <div className="flex justify-center py-16"><Spinner /></div>;
  }

  if (forbidden) {
    return <NoAccess message="Donor records are open to the board." />;
  }

  const q = search.trim().toLowerCase();
  const filtered = q
    ? donors.filter((d) => d.name.toLowerCase().includes(q) || d.email.toLowerCase().includes(q))
    : donors;

  return (
    <div className="max-w-5xl mx-auto space-y-6 page-enter">
      <PageHeader
        title="Donors"
        subtitle="Everyone who has given to the club, grouped by email."
        actions={
          donors.length > 0 ? (
            <Button variant="secondary" onClick={() => exportCsv(filtered)}>Export CSV</Button>
          ) : undefined
        }
      />


      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard label="Raised" value={formatCurrency(summary.totalRaisedCents)} />
          <StatCard label="Donors" value={summary.donorCount} />
          <StatCard label="Gifts" value={summary.totalDonationCount} />
        </div>
      )}

      {/* Search */}
      {donors.length > 0 && (
        <div>
          <input
            type="search"
            aria-label="Search donors"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full sm:max-w-sm text-sm px-4 py-2 rounded-xl bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-cranberry/40"
          />
        </div>
      )}

      {/* Table */}
      {donors.length === 0 ? (
        <EmptyState
          title="No donors yet"
          description="Gifts made on the website appear here."
        />
      ) : (
        <div className="p-card overflow-hidden">
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Table, scrolls sideways">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left dark:bg-gray-800/60">
                <tr>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 text-sm">Donor</th>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 text-xs text-right">Total</th>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 text-xs text-right hidden sm:table-cell">Gifts</th>
                  <th className="px-4 py-3 font-semibold text-gray-600 dark:text-gray-400 text-xs hidden md:table-cell">Last gift</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50/60 dark:hover:bg-gray-800/40">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{d.name}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400 truncate">{d.email}</p>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(d.totalDonatedCents)}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400 hidden sm:table-cell">
                      {d.totalDonationCount}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400 hidden md:table-cell">
                      <span>{giftDate(d.lastDonationDate)}</span>
                      <span className="text-xs text-gray-600 dark:text-gray-400 ml-2">{formatCurrency(d.lastDonationAmountCents)}</span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-sm text-gray-600 dark:text-gray-400">
                      No donors match &ldquo;{search}&rdquo;.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
