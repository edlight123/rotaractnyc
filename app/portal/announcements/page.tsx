'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/firebase/auth';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Select from '@/components/ui/Select';
import Spinner from '@/components/ui/Spinner';
import Modal from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import PageHeader, { SectionHeader } from '@/components/portal/PageHeader';
import PageContainer from '@/components/portal/PageContainer';
import { Plus, Trash2 } from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
  pinned?: boolean;
  audience?: 'all' | 'board' | 'members';
}

const BOARD_ROLES = ['admin', 'president', 'board', 'treasurer', 'secretary', 'vice-president'];
const ADMIN_ROLES = ['admin', 'president'];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

const AUDIENCE_LABEL = { all: '', members: 'Members only', board: 'Board only' } as const;

/** One announcement: when and who on the left, the message on the right. No box. */
function AnnouncementItem({ item, onDelete }: { item: Announcement; onDelete?: () => void }) {
  const audience = AUDIENCE_LABEL[item.audience ?? 'all'];
  return (
    <li className="group grid gap-x-10 gap-y-2 sm:grid-cols-[9rem_1fr]">
      <div className="text-sm leading-6 text-gray-600 dark:text-gray-400">
        <time dateTime={item.createdAt} className="block font-medium text-gray-900 dark:text-white">{formatDate(item.createdAt)}</time>
        {item.createdByName && <span className="block">{item.createdByName}</span>}
        {audience && <span className="block">{audience}</span>}
      </div>
      <div className="flex min-w-0 items-start justify-between gap-4">
        <div className="min-w-0 max-w-2xl">
          <h3 className="font-display text-lg font-bold leading-snug text-gray-900 dark:text-white">{item.title}</h3>
          <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed text-gray-700 dark:text-gray-300">{item.body}</p>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Delete announcement: ${item.title}`}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-red-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-red-400"
          >
            <Trash2 aria-hidden="true" className="h-4 w-4" />
          </button>
        )}
      </div>
    </li>
  );
}

export default function AnnouncementsPage() {
  const { user, member } = useAuth() as { user: { uid: string } | null; member: { role?: string; displayName?: string } | null };

  const role = member?.role ?? '';
  const isBoard = BOARD_ROLES.includes(role);
  const isAdmin = ADMIN_ROLES.includes(role);

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Compose form state
  const [composing, setComposing] = useState(false);
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState<'all' | 'board' | 'members'>('all');
  const [pinned, setPinned] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchAnnouncements = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/announcements');
      if (!res.ok) throw new Error('Failed to load');
      const data: Announcement[] = await res.json();
      // Sort: pinned first, then by date desc
      const sorted = [...data].sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setAnnouncements(sorted);
      setError(null);
    } catch {
      setError('Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') fetchAnnouncements();
    }, 5 * 60_000);
    return () => clearInterval(interval);
  }, [fetchAnnouncements]);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !body.trim()) {
      setFormError('Title and message are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/portal/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), body: body.trim(), audience, pinned }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || 'Failed to post');
      }
      setTitle('');
      setBody('');
      setAudience('all');
      setPinned(false);
      setComposing(false);
      toast('Announcement posted');
      await fetchAnnouncements();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to post announcement.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this announcement?')) return;
    try {
      const res = await fetch(`/api/portal/announcements?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete');
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    } catch {
      toast('Failed to delete announcement.', 'error');
    }
  }

  const pinnedItems = announcements.filter((a) => a.pinned);
  const recent = announcements.filter((a) => !a.pinned);
  const list = (items: Announcement[]) => (
    <ul className="space-y-8">
      {items.map((a) => (
        <AnnouncementItem key={a.id} item={a} onDelete={isAdmin ? () => handleDelete(a.id) : undefined} />
      ))}
    </ul>
  );

  return (
    <PageContainer className="pb-12">
      <PageHeader
        title="Announcements"
        subtitle="News from the board."
        actions={
          isBoard && (
            <Button onClick={() => setComposing(true)}>
              <Plus aria-hidden="true" className="h-4 w-4" /> New announcement
            </Button>
          )
        }
      />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-8 w-8 text-brand" />
        </div>
      ) : error && announcements.length === 0 ? (
        <p role="alert" className="text-red-700 dark:text-red-400">{error}</p>
      ) : announcements.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400">
          {isBoard ? 'Nothing posted yet. Your first announcement will show here for every member.' : 'Nothing posted yet. News from the board will show here.'}
        </p>
      ) : (
        <div className="space-y-10">
          {pinnedItems.length > 0 && (
            <section>
              <SectionHeader title="Pinned" className="mb-4" />
              {list(pinnedItems)}
            </section>
          )}
          {recent.length > 0 && (
            <section>
              {pinnedItems.length > 0 && <SectionHeader title="Latest" className="mb-4" />}
              {list(recent)}
            </section>
          )}
        </div>
      )}

      <Modal open={composing} onClose={() => !submitting && setComposing(false)} title="New announcement">
        <form onSubmit={handlePost} className="space-y-5">
          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            disabled={submitting}
          />
          <Textarea
            label="Message"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={7}
            maxLength={2000}
            disabled={submitting}
          />
          <Select
            label="Who sees it"
            value={audience}
            onChange={(e) => setAudience(e.target.value as 'all' | 'board' | 'members')}
            disabled={submitting}
            options={[
              { value: 'all', label: 'Everyone' },
              { value: 'members', label: 'Members only' },
              { value: 'board', label: 'Board only' },
            ]}
          />
          <label className="flex min-h-11 cursor-pointer select-none items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              disabled={submitting}
              className="h-4 w-4 rounded accent-cranberry"
            />
            Keep it at the top of the page
          </label>
          {formError && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{formError}</p>}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="ghost" disabled={submitting} onClick={() => setComposing(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Post announcement</Button>
          </div>
        </form>
      </Modal>
    </PageContainer>
  );
}
