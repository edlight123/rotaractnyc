'use client';

/**
 * useUnreadCounts — refreshes /api/portal/unread-counts every 5 minutes
 * while the tab is visible, and when the member comes back to it.
 *
 * Used by the mobile bottom-nav and the desktop sidebar to render unread
 * badges on Messages and Announcements. Also calls navigator.setAppBadge()
 * when supported, so the installed PWA shows a numeric badge on the icon.
 */

import { useEffect, useState } from 'react';

interface Counts {
  messages: number;
  announcements: number;
}

// Every refresh costs database reads for every open tab, so keep this slow and
// skip it entirely while the tab is in the background.
const POLL_MS = 5 * 60_000;
const MIN_GAP_MS = 60_000;

export function useUnreadCounts(enabled: boolean = true): Counts {
  const [counts, setCounts] = useState<Counts>({ messages: 0, announcements: 0 });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let lastFetch = 0;

    async function fetchCounts() {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastFetch < MIN_GAP_MS) return;
      lastFetch = Date.now();
      try {
        const res = await fetch('/api/portal/unread-counts', { credentials: 'include' });
        if (!res.ok || cancelled) return;
        const data: Counts = await res.json();
        if (cancelled) return;
        setCounts(data);

        // App icon badge (Chromium / Edge / Safari 16.4+)
        const total = (data.messages || 0) + (data.announcements || 0);
        try {
          if ('setAppBadge' in navigator) {
            if (total > 0) {
              (navigator as any).setAppBadge(total).catch(() => {});
            } else {
              (navigator as any).clearAppBadge?.().catch(() => {});
            }
          }
        } catch {
          // Best-effort — silently ignore
        }
      } catch {
        // Offline or auth lapsed — leave existing counts as-is
      }
    }

    fetchCounts();
    const timer = setInterval(fetchCounts, POLL_MS);

    // Refetch when tab regains focus
    const onFocus = () => fetchCounts();
    window.addEventListener('focus', onFocus);

    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [enabled]);

  return counts;
}
