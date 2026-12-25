'use client';

import NoAccess from '@/components/portal/NoAccess';
import PageHeader from '@/components/portal/PageHeader';
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import { apiGet, apiPost } from '@/hooks/useFirestore';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import { useToast } from '@/components/ui/Toast';

// ─── Types ─────────────────────────────────────────────────────────────────

interface ActivityLog {
  id: string;
  action: string;
  metadata: { sent?: number; skipped?: number; errors?: number; events?: number };
  createdAt: string;
}

type ReminderType = 'dues' | 'events' | 'welcome';

const ADMIN_ROLES = ['board', 'president', 'treasurer'];

const REMINDER_CONFIG: Record<ReminderType, { label: string; action: string; description: string; color: 'cranberry' | 'azure' | 'gold' }> = {
  dues: {
    label: 'Dues Reminders',
    action: 'dues_reminder_cron',
    description: 'Sends reminders to active members with unpaid dues (max once per 7 days per member).',
    color: 'cranberry',
  },
  events: {
    label: 'Event Reminders',
    action: 'event_reminder_cron',
    description: 'Sends reminders to RSVP\'d members for events in the next 3 days.',
    color: 'azure',
  },
  welcome: {
    label: 'Welcome Sequence',
    action: 'welcome_sequence_cron',
    description: 'Sends onboarding emails to new members (profile reminder, dues nudge, check-in).',
    color: 'gold',
  },
};

// ─── Helpers ───────────────────────────────────────────────────────────────

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function actionToType(action: string): ReminderType | null {
  if (action === 'dues_reminder_cron') return 'dues';
  if (action === 'event_reminder_cron') return 'events';
  if (action === 'welcome_sequence_cron') return 'welcome';
  return null;
}

function actionLabel(action: string): string {
  const type = actionToType(action);
  return type ? REMINDER_CONFIG[type].label : action;
}

// ─── Skeleton components ───────────────────────────────────────────────────

function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-5 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full" />
      </div>
      <div className="h-4 w-full bg-gray-100 dark:bg-gray-800 rounded mb-4" />
      <div className="flex items-center justify-between">
        <div className="h-4 w-40 bg-gray-100 dark:bg-gray-800 rounded" />
        <div className="h-9 w-24 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div className="animate-pulse space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-3">
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-4 w-36 bg-gray-100 dark:bg-gray-800 rounded" />
          <div className="h-4 w-12 bg-gray-100 dark:bg-gray-800 rounded" />
          <div className="h-4 w-12 bg-gray-100 dark:bg-gray-800 rounded" />
          <div className="h-4 w-12 bg-gray-100 dark:bg-gray-800 rounded" />
        </div>
      ))}
    </div>
  );
}

// ─── Page component ────────────────────────────────────────────────────────

export default function AdminRemindersPage() {
  const { member, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [triggeringType, setTriggeringType] = useState<ReminderType | null>(null);

  const hasAccess = member && ADMIN_ROLES.includes(member.role);

  const fetchLogs = useCallback(async () => {
    try {
      const data = await apiGet<{ logs: ActivityLog[] }>('/api/portal/admin/reminders');
      setLogs(data.logs);
    } catch (err) {
      console.error('Failed to fetch reminder logs:', err);
      toast('Failed to load reminder logs', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!hasAccess) {
      setLoading(false);
      return;
    }
    fetchLogs();
  }, [hasAccess, fetchLogs]);

  const handleTrigger = async (type: ReminderType) => {
    setTriggeringType(type);
    try {
      await apiPost('/api/portal/admin/reminders', { type });
      toast(`${REMINDER_CONFIG[type].label} triggered successfully!`, 'success');
      // Re-fetch logs to show the new entry
      await fetchLogs();
    } catch (err: any) {
      toast(err.message || 'Failed to trigger reminder', 'error');
    } finally {
      setTriggeringType(null);
    }
  };

  // Auth loading
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  // Access denied
  if (!hasAccess) {
    return <NoAccess message="Reminders are open to the board." />;
  }

  // Derive last-run info per type
  const lastRuns: Record<ReminderType, ActivityLog | undefined> = {
    dues: logs.find((l) => l.action === 'dues_reminder_cron'),
    events: logs.find((l) => l.action === 'event_reminder_cron'),
    welcome: logs.find((l) => l.action === 'welcome_sequence_cron'),
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 page-enter">
      <PageHeader title="Reminders" subtitle="Emails the portal sends on its own. You can also send any of them now." />

      {/* Reminder cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.entries(REMINDER_CONFIG) as [ReminderType, typeof REMINDER_CONFIG[ReminderType]][]).map(([type, config]) => {
            const lastRun = lastRuns[type];
            const isTriggering = triggeringType === type;

            return (
              <div
                key={type}
                className="rounded-2xl bg-white dark:bg-gray-900 p-6 flex flex-col"
              >
                {/* Title + status */}
                <h2 className="mb-2 font-display text-lg font-bold text-gray-900 dark:text-white">{config.label}</h2>

                {/* Description */}
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 flex-1 leading-relaxed">
                  {config.description}
                </p>

                {/* Last run info */}
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-5">
                  {lastRun ? (
                    <span>
                      Last sent <span className="font-medium text-gray-900 dark:text-white">{timeAgo(lastRun.createdAt)}</span>
                      {', '}
                      {lastRun.metadata.sent ?? 0} emails
                      {(lastRun.metadata.errors ?? 0) > 0 && (
                        <span className="text-red-500">, {lastRun.metadata.errors} errors</span>
                      )}
                    </span>
                  ) : (
                    <span>Not sent yet</span>
                  )}
                </div>

                {/* Action */}
                <Button
                  variant="secondary"
                  size="sm"
                  loading={isTriggering}
                  disabled={triggeringType !== null}
                  onClick={() => handleTrigger(type)}
                  className="w-full"
                >
                  {isTriggering ? 'Sending…' : 'Send now'}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Activity log table */}
      <div>
        <h2 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-4">Recently sent</h2>

        {loading ? (
          <TableSkeleton />
        ) : logs.length === 0 ? (
          <p className="p-card px-6 py-8 text-sm text-gray-600 dark:text-gray-400">Nothing sent yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white dark:bg-gray-900" tabIndex={0} role="region" aria-label="Table, scrolls sideways">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left dark:bg-gray-800/60">
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400">Type</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400">Date</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400">Sent</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400">Skipped</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-600 dark:text-gray-400">Errors</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => {

                  return (
                    <tr key={log.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-medium text-gray-900 dark:text-white">{actionLabel(log.action)}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                        {formatDate(log.createdAt)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {log.metadata.sent ?? 0}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <span className="text-gray-600 dark:text-gray-400">
                          {log.metadata.skipped ?? 0}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {(log.metadata.errors ?? 0) > 0 ? (
                          <span className="font-semibold text-red-600 dark:text-red-400">
                            {log.metadata.errors}
                          </span>
                        ) : (
                          <span className="text-gray-600 dark:text-gray-400">0</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
