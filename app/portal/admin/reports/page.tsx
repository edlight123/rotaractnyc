'use client';

import NoAccess from '@/components/portal/NoAccess';
import PageHeader from '@/components/portal/PageHeader';
import { useState } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';

// ─── Types ─────────────────────────────────────────────────────────────────

type ExportType = 'members' | 'dues' | 'rsvps' | 'attendance' | 'service-hours';

interface ExportCard {
  type: ExportType;
  title: string;
  description: string;
}

const ADMIN_ROLES = ['board', 'president', 'treasurer'];

// ─── Export cards config ───────────────────────────────────────────────────

const EXPORTS: ExportCard[] = [
  {
    type: 'members',
    title: 'Members',
    description: 'Contact details and status for every member.',
  },
  {
    type: 'dues',
    title: 'Dues',
    description: 'Who has paid and who has not.',
  },
  {
    type: 'rsvps',
    title: 'Event replies',
    description: 'Who said they were coming to each event.',
  },
  {
    type: 'attendance',
    title: 'Attendance',
    description: 'Who was checked in at each event.',
  },
  {
    type: 'service-hours',
    title: 'Service hours',
    description: 'Every logged hour, by member.',
  },
];

// ─── Page ──────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const { user, member } = useAuth();
  const { toast } = useToast();
  const [downloading, setDownloading] = useState<ExportType | null>(null);

  // ── Access control ──
  if (!user || !member) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!ADMIN_ROLES.includes(member.role)) {
    return <NoAccess message="Reports are open to the board." />;
  }

  // ── Download handler ──
  async function handleDownload(type: ExportType) {
    setDownloading(type);
    try {
      const res = await fetch(`/api/portal/exports?type=${type}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Download failed' }));
        throw new Error(err.error || 'Download failed');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-export-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      toast('Report downloaded', 'success');
    } catch (err: any) {
      toast(err.message || 'Failed to download report', 'error');
    } finally {
      setDownloading(null);
    }
  }

  // ── Render ──
  return (
    <div className="max-w-5xl mx-auto space-y-8 page-enter">
      <PageHeader title="Reports" subtitle="Spreadsheets of the club's records, ready for Excel or Google Sheets." />

      <ul className="p-card py-2">
        {EXPORTS.map((item) => (
          <li key={item.type} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-4">
            <div className="min-w-0">
              <h2 className="font-semibold text-gray-900 dark:text-white">{item.title}</h2>
              <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">{item.description}</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              loading={downloading === item.type}
              disabled={downloading !== null}
              onClick={() => handleDownload(item.type)}
              aria-label={`Download ${item.title}`}
            >
              {downloading === item.type ? 'Preparing…' : 'Download'}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
