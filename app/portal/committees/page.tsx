'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import PageHeader, { SectionHeader } from '@/components/portal/PageHeader';
import PageContainer from '@/components/portal/PageContainer';
import { useAuth } from '@/lib/firebase/auth';
import { useCommittees } from '@/hooks/useFirestore';
import { useToast } from '@/components/ui/Toast';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import { cn } from '@/lib/utils/cn';
import type { Committee } from '@/types';
import { Plus, Pencil, Mail } from 'lucide-react';
import CommitteeGroupEmailsModal from '@/components/portal/CommitteeGroupEmailsModal';

// ─── Create Committee Modal ───────────────────────────────────────────────────

function CreateCommitteeModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [capacity, setCapacity] = useState(5);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/portal/committees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), description: description.trim(), capacity }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to create committee');
      }
      toast(`${name.trim()} committee created!`, 'success');
      setName('');
      setDescription('');
      setCapacity(5);
      onCreated();
      onClose();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New Committee">
      <form onSubmit={handleSubmit} className="space-y-4 p-1">
        <Input
          label="Committee Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Community Service"
          required
        />
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description
          </label>
          <textarea
            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cranberry/30 focus:border-cranberry resize-none"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does this committee do?"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Capacity <span className="text-gray-600 dark:text-gray-400 font-normal">(0 = unlimited)</span>
          </label>
          <Input
            type="number"
            min={0}
            value={capacity}
            onChange={(e) => setCapacity(parseInt(e.target.value) || 0)}
          />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" loading={loading}>Create Committee</Button>
        </div>
      </form>
    </Modal>
  );
}

// ─── Committee Row ────────────────────────────────────────────────────────────

function CommitteeRow({
  committee,
  currentMemberId,
  isBoard,
  myCommitteeCount,
  onJoin,
  onLeave,
  loadingId,
}: {
  committee: Committee;
  currentMemberId: string;
  isBoard: boolean;
  myCommitteeCount: number;
  onJoin: (id: string) => Promise<void>;
  onLeave: (id: string) => Promise<void>;
  loadingId: string | null;
}) {
  const { memberIds = [], waitlistIds = [], pendingMemberIds = [], capacity = 5 } = committee;
  const isInactive = committee.status === 'inactive';
  const isMember = memberIds.includes(currentMemberId);
  const onWaitlist = waitlistIds.includes(currentMemberId);
  const isPending = pendingMemberIds.includes(currentMemberId);
  const isFull = capacity > 0 && memberIds.length >= capacity;
  const isLoading = loadingId === committee.id;
  const involved = isMember || onWaitlist || isPending;

  const status = isMember
    ? "You're on this committee"
    : onWaitlist
      ? "You're on the waitlist"
      : isPending
        ? 'Waiting for board approval'
        : isInactive
          ? 'Inactive, not taking members'
          : '';

  const count = memberIds.length;
  const facts = [
    committee.chairName && `Chaired by ${committee.chairName}`,
    count === 0 ? 'No members yet' : `${count} ${count === 1 ? 'member' : 'members'}`,
    isFull && 'full',
    waitlistIds.length > 0 && `${waitlistIds.length} on the waitlist`,
  ].filter(Boolean);

  const action = involved
    ? { label: isMember ? 'Leave' : onWaitlist ? 'Leave waitlist' : 'Withdraw', run: onLeave }
    : { label: myCommitteeCount >= 2 ? 'Apply' : isFull ? 'Join waitlist' : 'Join', run: onJoin };

  return (
    <li className={cn('p-card flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-8', isInactive && !isMember && 'opacity-70')}>
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-lg font-bold leading-snug">
          <Link
            href={`/portal/committees/${committee.slug}`}
            className="rounded text-gray-900 transition-colors hover:text-cranberry focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cranberry-500 dark:text-white dark:hover:text-cranberry-300"
          >
            {committee.name}
          </Link>
        </h3>
        {committee.description && (
          <p className="mt-0.5 max-w-2xl text-sm leading-relaxed text-gray-600 dark:text-gray-400">{committee.description}</p>
        )}
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
          {status && <span className="font-semibold text-gray-900 dark:text-white">{status}. </span>}
          {facts.join(', ')}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {isBoard && (
          <Link
            href={`/portal/committees/${committee.slug}?tab=overview&edit=1`}
            aria-label={`Edit ${committee.name}`}
            className="order-last grid h-11 w-11 place-items-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white sm:order-first"
          >
            <Pencil aria-hidden="true" className="h-4 w-4" />
          </Link>
        )}
        {(involved || !isInactive) && (
          <Button
            variant={involved ? 'ghost' : 'secondary'}
            className="flex-1 sm:min-w-28 sm:flex-none"
            loading={isLoading}
            disabled={isMember && isInactive}
            aria-label={`${action.label}: ${committee.name}`}
            onClick={() => action.run(committee.id)}
          >
            {action.label}
          </Button>
        )}
      </div>
    </li>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CommitteesPage() {
  const { member } = useAuth();
  const { data: committees, loading } = useCommittees();
  const [showCreate, setShowCreate] = useState(false);
  const [showGroupEmails, setShowGroupEmails] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [showInactive, setShowInactive] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const isBoard =
    member?.role === 'board' ||
    member?.role === 'president' ||
    member?.role === 'treasurer';

  const handleJoin = async (id: string) => {
    if (!member) return;
    setLoadingId(id);
    try {
      const res = await fetch(`/api/portal/committees/${id}/join`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to join');
      if (data.status === 'pending_approval') {
        toast(data.message, 'info');
      } else {
        toast(data.message || 'Joined!', 'success');
      }
      router.refresh();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setLoadingId(null);
    }
  };

  const handleLeave = async (id: string) => {
    if (!member) return;
    setLoadingId(id);
    try {
      const res = await fetch(`/api/portal/committees/${id}/leave`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to leave');
      toast(data.message || 'Left committee.', 'success');
      router.refresh();
    } catch (err: any) {
      toast(err.message, 'error');
    } finally {
      setLoadingId(null);
    }
  };

  if (!member) return null;

  const allCommittees = committees as Committee[];
  const visibleCommittees = isBoard
    ? showInactive ? allCommittees : allCommittees.filter((c) => c.status !== 'inactive')
    : allCommittees.filter((c) => c.status !== 'inactive');

  const isMine = (c: Committee) =>
    [c.memberIds, c.waitlistIds, c.pendingMemberIds].some((ids) => ids?.includes(member.id));
  const myCommitteeCount = allCommittees.filter(
    (c) => c.memberIds?.includes(member.id) && c.status !== 'inactive',
  ).length;

  const inactiveCount = allCommittees.filter((c) => c.status === 'inactive').length;

  return (
    <PageContainer>
      <PageHeader
        title="Committees"
        subtitle={
          myCommitteeCount >= 2
            ? 'You can be on two committees. A third needs board approval.'
            : 'Small teams that run the club. Join one or two that interest you.'
        }
        actions={
          isBoard && (
            <>
              <Button variant="secondary" onClick={() => setShowGroupEmails(true)}>
                <Mail aria-hidden="true" className="h-4 w-4" /> Group emails
              </Button>
              <Button onClick={() => setShowCreate(true)}>
                <Plus aria-hidden="true" className="h-4 w-4" /> New committee
              </Button>
            </>
          )
        }
      />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      ) : visibleCommittees.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400">
          {isBoard ? 'No committees yet. Create the first one to get started.' : 'No committees yet. They will show here once the board sets them up.'}
        </p>
      ) : (
        <div className="space-y-6">
          {[
            { title: 'Your committees', items: visibleCommittees.filter(isMine) },
            { title: 'Open to join', items: visibleCommittees.filter((c) => !isMine(c)) },
          ]
            .filter((g) => g.items.length > 0)
            .map((g, _i, groups) => (
              <section key={g.title}>
                {groups.length > 1 && <SectionHeader title={g.title} />}
                <ul className="space-y-2">
                  {g.items.map((c) => (
                    <CommitteeRow
                      key={c.id}
                      committee={c}
                      currentMemberId={member.id}
                      isBoard={isBoard}
                      myCommitteeCount={myCommitteeCount}
                      onJoin={handleJoin}
                      onLeave={handleLeave}
                      loadingId={loadingId}
                    />
                  ))}
                </ul>
              </section>
            ))}
        </div>
      )}

      {isBoard && inactiveCount > 0 && (
        <Button variant="ghost" onClick={() => setShowInactive((v) => !v)}>
          {showInactive ? 'Hide inactive committees' : `Show inactive committees (${inactiveCount})`}
        </Button>
      )}

      <CreateCommitteeModal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={() => router.refresh()}
      />

      <CommitteeGroupEmailsModal
        open={showGroupEmails}
        onClose={() => setShowGroupEmails(false)}
        onProvisioned={() => router.refresh()}
      />
    </PageContainer>
  );
}
