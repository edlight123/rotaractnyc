'use client';

import PortalSection from '@/components/portal/PortalSection';
import StatCard from '@/components/ui/StatCard';
import NoAccess from '@/components/portal/NoAccess';
import PageHeader from '@/components/portal/PageHeader';
import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import { apiGet } from '@/hooks/useFirestore';
import { useToast } from '@/components/ui/Toast';
import Spinner from '@/components/ui/Spinner';
import Button from '@/components/ui/Button';
import MiniLineChart from '@/components/portal/analytics/MiniLineChart';
import MiniBarChart from '@/components/portal/analytics/MiniBarChart';

// ─── Types ─────────────────────────────────────────────────────────────────

interface TopContributor {
  memberId: string;
  memberName: string;
  hours: number;
}

interface AnalyticsData {
  overview: {
    totalMembers: number;
    activeMembers: number;
    newMembersThisMonth: number;
    newMembersLastMonth: number;
    memberGrowthPercent: number;
  };
  dues: {
    totalPaid: number;
    totalUnpaid: number;
    collectionRate: number;
    totalRevenue: number;
  };
  events: {
    totalEventsThisYear: number;
    avgAttendance: number;
    totalRsvps: number;
    checkInRate: number;
  };
  serviceHours: {
    totalApprovedHours: number;
    avgHoursPerMember: number;
    topContributors: TopContributor[];
  };
  engagement: {
    profileCompletionRate: number;
    onboardingCompletionRate: number;
    postsThisMonth: number;
  };
  membershipTrend: { month: string; count: number }[];
  duesOverTime: { cycle: string; paid: number; total: number }[];
}

const ADMIN_ROLES = ['board', 'president', 'treasurer'];

// ─── Icons (Heroicons outline) ─────────────────────────────────────────────

// ─── Helpers ───────────────────────────────────────────────────────────────


// ─── Skeleton Components ──────────────────────────────────────────────────

function KpiSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="bg-white dark:bg-gray-900 rounded-2xl p-5 animate-pulse">
          <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-3" />
          <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 rounded mb-2" />
          <div className="h-3 w-16 bg-gray-100 dark:bg-gray-800 rounded" />
        </div>
      ))}
    </div>
  );
}

function ChartSkeleton({ h = 'h-56' }: { h?: string }) {
  return (
    <div className={`bg-white dark:bg-gray-900 rounded-2xl p-6 animate-pulse ${h}`}>
      <div className="h-4 w-40 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
      <div className="h-full w-full bg-gray-100 dark:bg-gray-800 rounded-xl" />
    </div>
  );
}

// ─── Progress Ring ────────────────────────────────────────────────────────

function ProgressRing({ value, label, color = '#9B1B30' }: { value: number; label: string; color?: string }) {
  const size = 96;
  const stroke = 8;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          className="text-gray-100 dark:text-gray-800"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <span className="text-xl font-bold text-gray-900 dark:text-white -mt-[68px] mb-8">
        {Math.round(value)}%
      </span>
      <p className="text-sm text-gray-600 dark:text-gray-400 text-center font-medium">{label}</p>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────

export default function AnalyticsDashboard() {
  const { user, member } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async (showToast = false) => {
    try {
      const result = await apiGet<AnalyticsData>('/api/portal/analytics');
      setData(result);
      if (showToast) toast('Dashboard refreshed', 'success');
    } catch (err) {
      console.error('Failed to load analytics:', err);
      toast('Failed to load analytics data', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (user && member && ADMIN_ROLES.includes(member.role)) {
      fetchData();
    } else if (member) {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, member]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData(true);
  };

  // ─── Guards ───

  if (!member || loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!ADMIN_ROLES.includes(member.role)) {
    return <NoAccess message="Analytics are open to the board." />;
  }

  if (!data) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <KpiSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  // ─── Derived values ───

  const { overview, dues, events, serviceHours, engagement, membershipTrend, duesOverTime } = data;

  const topContributors = serviceHours.topContributors.slice(0, 5);
  const maxContributorHours = topContributors.length > 0 ? Math.max(...topContributors.map((c) => c.hours)) : 1;

  return (
    <div className="max-w-5xl mx-auto space-y-6 page-enter">
      <PageHeader
        title="Analytics"
        subtitle="How the club is doing this year."
        actions={
          <Button variant="secondary" onClick={handleRefresh} loading={refreshing}>Refresh</Button>
        }
      />


      {/* Section 1: KPI Cards */}
      <section aria-label="Key performance indicators">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Members"
            value={overview.totalMembers}
            trend={{ value: Number(overview.memberGrowthPercent.toFixed(1)), label: 'since last month' }}
          />
          <StatCard
            label="Dues collected"
            value={`${dues.collectionRate.toFixed(0)}%`}
            note={`${dues.totalPaid} of ${dues.totalPaid + dues.totalUnpaid} members`}
          />
          <StatCard
            label="Average attendance"
            value={events.avgAttendance}
            note={`${events.totalEventsThisYear} events this year`}
          />
          <StatCard
            label="Service hours"
            value={serviceHours.totalApprovedHours.toLocaleString()}
            note={`${serviceHours.avgHoursPerMember.toFixed(1)} per member on average`}
          />
        </div>
      </section>

      {/* Section 2: Membership Growth */}
      <section aria-label="Membership growth chart">
        <PortalSection title="Membership" description="Last 12 months">
          <MiniLineChart
            data={membershipTrend.map((d) => ({ label: d.month, value: d.count }))}
            color="#9B1B30"
            height={240}
          />
        </PortalSection>
      </section>

      {/* Section 3: Dues Overview */}
      <section aria-label="Dues overview chart">
        <PortalSection title="Dues" description="Members who paid, by Rotary year">
          <MiniBarChart
            data={duesOverTime.map((d) => ({
              label: d.cycle,
              value: d.paid,
              max: d.total,
              color: '#9B1B30',
            }))}
          />
        </PortalSection>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 4: Top Service Contributors */}
        <section aria-label="Top service contributors">
          <PortalSection title="Most service hours" description="The five members with the most hours">
            {topContributors.length === 0 ? (
              <p className="text-sm text-gray-600 dark:text-gray-400 py-4">No contributors yet</p>
            ) : (
              <div className="space-y-3">
                {topContributors.map((c, i) => (
                  <div key={c.memberId} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-600 dark:text-gray-400 w-5 text-right">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
                          {c.memberName}
                        </span>
                        <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 ml-2">
                          {c.hours} hrs
                        </span>
                      </div>
                      <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cranberry rounded-full transition-all duration-500"
                          style={{ width: `${(c.hours / maxContributorHours) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PortalSection>
        </section>

        {/* Section 5: Engagement Metrics */}
        <section aria-label="Engagement metrics">
          <PortalSection title="Engagement" description="Share of members, and of people checked in at events">
            <div className="grid grid-cols-3 gap-4 py-4">
              <ProgressRing
                value={engagement.profileCompletionRate}
                label="Profile finished"
                color="#9B1B30"
              />
              <ProgressRing
                value={engagement.onboardingCompletionRate}
                label="Tour finished"
                color="#9B1B30"
              />
              <ProgressRing
                value={events.checkInRate}
                label="Checked in"
                color="#9B1B30"
              />
            </div>
          </PortalSection>
        </section>
      </div>
    </div>
  );
}
