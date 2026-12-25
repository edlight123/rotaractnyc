'use client';

import StatCard from '@/components/ui/StatCard';
import PageHeader from '@/components/portal/PageHeader';
import PortalSection from '@/components/portal/PortalSection';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import { apiGet } from '@/hooks/useFirestore';
import { useToast } from '@/components/ui/Toast';
import Spinner from '@/components/ui/Spinner';
import Avatar from '@/components/ui/Avatar';
import ProgressRing from '@/components/ui/ProgressRing';

// ─── Types ──────────────────────────────────────────────────────────────────

interface LeaderboardEntry {
  memberId: string;
  memberName: string;
  memberPhoto?: string;
  hours: number;
  rank: number;
}

interface MonthlyTrend {
  month: string;
  hours: number;
}

interface EventBreakdown {
  eventTitle: string;
  totalHours: number;
  participantCount: number;
}

interface AnalyticsData {
  summary: {
    totalApproved: number;
    totalPending: number;
    avgPerMember: number;
    membersAtGoal: number;
    totalMembers: number;
  };
  leaderboard: LeaderboardEntry[];
  monthlyTrend: MonthlyTrend[];
  byEvent: EventBreakdown[];
  myStats?: {
    totalApproved: number;
    totalPending: number;
    rank: number | null;
    percentile: number | null;
    goal: number;
    progress: number;
  };
}

// ─── Icons ──────────────────────────────────────────────────────────────────

// ─── Skeleton ───────────────────────────────────────────────────────────────

function SkeletonBlock({ className }: { className?: string }) {
  return <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className ?? ''}`} />;
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      {/* My Progress skeleton */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 ">
        <div className="flex items-center gap-6">
          <SkeletonBlock className="h-28 w-28 rounded-full" />
          <div className="flex-1 space-y-3">
            <SkeletonBlock className="h-5 w-40" />
            <SkeletonBlock className="h-4 w-32" />
            <SkeletonBlock className="h-4 w-24" />
          </div>
        </div>
      </div>

      {/* Summary cards skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl p-5 ">
            <SkeletonBlock className="h-3 w-20 mb-3" />
            <SkeletonBlock className="h-8 w-16 mb-2" />
            <SkeletonBlock className="h-3 w-14" />
          </div>
        ))}
      </div>

      {/* Leaderboard skeleton */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 ">
        <SkeletonBlock className="h-5 w-32 mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <SkeletonBlock className="h-10 w-10 rounded-full" />
              <SkeletonBlock className="h-4 w-32" />
              <div className="flex-1" />
              <SkeletonBlock className="h-4 w-12" />
            </div>
          ))}
        </div>
      </div>

      {/* Charts skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 h-72">
          <SkeletonBlock className="h-5 w-32 mb-4" />
          <SkeletonBlock className="h-48 w-full rounded-xl" />
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 h-72">
          <SkeletonBlock className="h-5 w-40 mb-4" />
          <SkeletonBlock className="h-48 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// ─── Monthly Trend Bar Chart (SVG) ─────────────────────────────────────────

function MonthlyTrendChart({ data }: { data: MonthlyTrend[] }) {
  const maxHours = Math.max(...data.map((d) => d.hours), 1);
  const barWidth = 40;
  const gap = 12;
  const chartHeight = 180;
  const chartWidth = data.length * (barWidth + gap) - gap;

  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Monthly trend chart">
      <svg
        // 20 units of headroom so the number above the tallest bar is not cut off
        viewBox={`0 -20 ${chartWidth + 20} ${chartHeight + 60}`}
        style={{ maxWidth: chartWidth * 1.4 }}
        className={`w-full max-h-72 ${data.length > 7 ? 'min-w-[460px]' : ''}`}
        role="img"
        aria-label="Monthly service hours trend"
      >
        {data.map((d, i) => {
          const barHeight = maxHours > 0 ? (d.hours / maxHours) * chartHeight : 0;
          const x = i * (barWidth + gap) + 10;
          const y = chartHeight - barHeight;

          return (
            <g key={d.month}>
              {/* Bar */}
              <rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={4}
                className="fill-cranberry transition-all duration-500"
                opacity={0.85}
              />
              {/* Value on top */}
              {d.hours > 0 && (
                <text
                  x={x + barWidth / 2}
                  y={y - 6}
                  textAnchor="middle"
                  className="fill-gray-600 dark:fill-gray-400"
                  fontSize={11}
                  fontWeight={600}
                >
                  {d.hours}
                </text>
              )}
              {/* Month label */}
              <text
                x={x + barWidth / 2}
                y={chartHeight + 16}
                textAnchor="middle"
                className="fill-gray-500 dark:fill-gray-400"
                fontSize={10}
              >
                {d.month.split(' ')[0]}
              </text>
              {/* Year label (only show for Jan or first item) */}
              {(d.month.startsWith('Jan') || i === 0) && (
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 30}
                  textAnchor="middle"
                  className="fill-gray-500 dark:fill-gray-400"
                  fontSize={9}
                >
                  {d.month.split(' ')[1]}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ─── Main Page ──────────────────────────────────────────────────────────────

export default function ServiceHoursAnalyticsPage() {
  const { user, member } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !member) return;

    apiGet<AnalyticsData>('/api/portal/service-hours/analytics')
      .then(setData)
      .catch((err) => {
        console.error('Failed to load analytics:', err);
        toast('Failed to load analytics', 'error');
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, member]);

  const maxLeaderboardHours = data?.leaderboard?.[0]?.hours || 1;

  return (
    <div className="max-w-5xl mx-auto space-y-6 page-enter">
      <PageHeader
        title="Service analytics"
        subtitle="Hours the club has given this Rotary year, and who gave them."
        backHref="/portal/service-hours"
        backLabel="Service hours"
      />

      {loading ? (
        <LoadingSkeleton />
      ) : !data ? (
        <div className="text-center py-20 text-gray-600 dark:text-gray-400">
          <p>The numbers didn&apos;t load. Refresh the page to try again.</p>
        </div>
      ) : (
        <>
          {/* ── My Progress Card ─────────────────────────────────────── */}
          {data.myStats && (
            <PortalSection title="Your progress">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <ProgressRing
                  value={data.myStats.totalApproved}
                  max={data.myStats.goal}
                  size={120}
                  strokeWidth={10}
                  color="cranberry"
                  label={`${data.myStats.totalApproved} of ${data.myStats.goal} hours`}
                  sublabel="hours"
                />
                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <p className="font-display text-xl font-bold text-gray-900 dark:text-white">
                    {data.myStats.progress >= 100
                      ? 'You reached your goal'
                      : `${data.myStats.goal - data.myStats.totalApproved} hours to go`}
                  </p>
                  {data.myStats.totalPending > 0 && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {data.myStats.totalPending} more waiting for approval.
                    </p>
                  )}
                  {data.myStats.rank != null ? (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      You&apos;re number {data.myStats.rank} of {data.summary.totalMembers} members.
                    </p>
                  ) : (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Log your first service hours to appear in the ranking.
                    </p>
                  )}
                </div>
              </div>
            </PortalSection>
          )}

          {/* ── Summary Cards ────────────────────────────────────────── */}
          <section aria-label="Summary statistics">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                label="Approved"
                value={data.summary.totalApproved.toLocaleString()}
                note="hours, club-wide"
              />
              <StatCard
                label="Average per member"
                value={data.summary.avgPerMember.toString()}
                note="hours"
              />
              <StatCard
                label="Members at goal"
                value={`${data.summary.membersAtGoal} of ${data.summary.totalMembers}`}
                note="40 hours or more"
              />
              <StatCard
                label="Pending"
                value={data.summary.totalPending.toLocaleString()}
                note="awaiting review"
              />
            </div>
          </section>

          {/* ── Leaderboard ──────────────────────────────────────────── */}
          <PortalSection title="Most hours" description="The 20 members with the most approved hours.">

            {data.leaderboard.length === 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-400 py-4 text-center">
                No approved hours yet.
              </p>
            ) : (
              <div className="space-y-2">
                {data.leaderboard.map((entry) => {
                  const isMe = entry.memberId === member?.id;
                  const barPct = Math.max(4, (entry.hours / maxLeaderboardHours) * 100);

                  return (
                    <div
                      key={entry.memberId}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                        isMe
                          ? 'bg-gray-50 dark:bg-gray-800/60'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'
                      }`}
                    >
                      {/* Rank */}
                      <span className="w-7 text-center text-sm font-bold tabular-nums text-gray-600 dark:text-gray-400">
                        {entry.rank}
                      </span>

                      {/* Avatar */}
                      <Avatar
                        src={entry.memberPhoto}
                        alt={entry.memberName}
                        size="sm"
                      />

                      {/* Name + bar */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate text-gray-900 dark:text-white">
                          {entry.memberName}
                          {isMe && <span className="text-xs ml-1.5">(you)</span>}
                        </p>
                        {/* Hours bar */}
                        <div className="mt-1 h-1.5 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ease-out ${
                              isMe
                                ? 'bg-cranberry'
                                : 'bg-cranberry/50 dark:bg-cranberry/40'
                            }`}
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Hours */}
                      <span className="text-sm font-bold tabular-nums text-gray-900 dark:text-white whitespace-nowrap">
                        {entry.hours} hrs
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </PortalSection>

          {/* ── Monthly Trend + Top Events ───────────────────────────── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Trend */}
            <PortalSection title="Hours by month">
              {data.monthlyTrend.every((m) => m.hours === 0) ? (
                <p className="text-sm text-gray-600 dark:text-gray-400 py-10 text-center">
                  No data for the last 12 months.
                </p>
              ) : (
                <MonthlyTrendChart data={data.monthlyTrend} />
              )}
            </PortalSection>

            {/* Top Events */}
            <PortalSection title="Hours by event">
              {data.byEvent.length === 0 ? (
                <p className="text-sm text-gray-600 dark:text-gray-400 py-10 text-center">
                  No event data yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {data.byEvent.map((ev, i) => {
                    const maxEventHours = data.byEvent[0]?.totalHours || 1;
                    const pct = Math.max(6, (ev.totalHours / maxEventHours) * 100);

                    return (
                      <div key={`${ev.eventTitle}-${i}`}>
                        <div className="flex items-baseline justify-between mb-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate pr-3">
                            {ev.eventTitle}
                          </p>
                          <span className="text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
                            {ev.totalHours} hours, {ev.participantCount} {ev.participantCount === 1 ? 'member' : 'members'}
                          </span>
                        </div>
                        <div className="h-2 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-cranberry rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </PortalSection>
          </div>
        </>
      )}
    </div>
  );
}
