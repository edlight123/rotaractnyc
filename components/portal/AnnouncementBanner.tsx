'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  pinned?: boolean;
}

export default function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState<Announcement | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    async function fetchPinned() {
      try {
        const res = await fetch('/api/portal/announcements');
        if (!res.ok) return;
        const data: Announcement[] = await res.json();
        const pinned = data.find((a) => a.pinned);
        if (!pinned) return;

        const dismissedId =
          typeof window !== 'undefined'
            ? localStorage.getItem('dismissed_announcement')
            : null;

        if (dismissedId === pinned.id) {
          setDismissed(true);
        }
        setAnnouncement(pinned);
      } catch {
        // silently fail — banner is non-critical
      }
    }
    fetchPinned();
  }, []);

  function dismiss() {
    if (!announcement) return;
    localStorage.setItem('dismissed_announcement', announcement.id);
    setDismissed(true);
  }

  if (!announcement || dismissed) return null;

  const truncatedBody =
    announcement.body.length > 120
      ? announcement.body.slice(0, 120).trimEnd() + '…'
      : announcement.body;

  return (
    <section
      aria-label="Pinned announcement"
      className="mb-6 flex items-start gap-3 rounded-2xl bg-white py-4 pl-5 pr-3 dark:bg-gray-900"
    >
      <div className="min-w-0 flex-1">
        <p className="font-display font-bold leading-snug text-gray-900 dark:text-white">
          {announcement.title}
        </p>
        <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{truncatedBody}</p>
        <Link
          href="/portal/announcements"
          className="mt-2 inline-block text-sm font-semibold text-brand hover:underline"
        >
          {announcement.body.length > 120 ? 'Read the full announcement' : 'See all announcements'}
        </Link>
      </div>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss announcement"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-gray-600 transition-colors hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </section>
  );
}
