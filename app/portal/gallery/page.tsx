'use client';

import { localMediaUrl } from '@/lib/media/localMedia';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import Spinner from '@/components/ui/Spinner';
import { formatDate } from '@/lib/utils/format';

export default function PortalGalleryPage() {
  const { member, loading: authLoading } = useAuth();
  const [albums, setAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAlbums = useCallback(async () => {
    try {
      const res = await fetch('/api/portal/albums');
      if (!res.ok) throw new Error();
      setAlbums(await res.json());
    } catch {
      // silently fail — albums just won't show
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && member) fetchAlbums();
  }, [authLoading, member, fetchAlbums]);

  if (authLoading || loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="container-page max-sm:px-0 sm:py-8">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display text-gray-900 dark:text-white">
            Photo Gallery
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
            Browse photos from our events and activities
          </p>
        </div>
      </div>

      {albums.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 dark:bg-gray-900 rounded-2xl">
          <p className="text-gray-600 dark:text-gray-400 text-lg">No albums yet</p>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-2">
            Check back after our next event!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {albums.map((album: any, i: number) => (
            <Link
              key={album.id}
              href={`/portal/gallery/${album.id}`}
              className="group p-card overflow-hidden hover:shadow-xl hover:border-cranberry-200 dark:hover:border-cranberry-800 transition-all duration-300"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                {album.coverPhotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={localMediaUrl(album.coverPhotoUrl)}
                    alt={album.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div
                    className={`w-full h-full bg-cranberry-900 flex items-center justify-center`}
                  >
                  </div>
                )}
                <div className="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-full">
                  {album.photoCount || 0} photo{(album.photoCount || 0) !== 1 ? 's' : ''}
                </div>
              </div>
              <div className="p-3 sm:p-5">
                <h3 className="font-display font-bold text-gray-900 dark:text-white group-hover:text-cranberry transition-colors leading-snug sm:text-lg">
                  {album.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {formatDate(album.date)}
                </p>
                {album.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 line-clamp-2 max-sm:hidden">
                    {album.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
