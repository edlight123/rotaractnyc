'use client';

import Tabs from '@/components/ui/Tabs';
import PageHeader from '@/components/portal/PageHeader';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth';
import { useArticles } from '@/hooks/useFirestore';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import SearchInput from '@/components/ui/SearchInput';
import ArticleCard from '@/components/portal/ArticleCard';
import { defaultArticles } from '@/lib/defaults/data';
import type { Article } from '@/types';

export default function PortalArticlesPage() {
  const router = useRouter();
  const { member } = useAuth();
  const { data: firestoreArticles, loading } = useArticles(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'drafts'>('all');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canManage = member && ['board', 'president', 'treasurer'].includes(member.role);
  // Any active member can contribute drafts (publishing needs board/chair —
  // enforced server-side).
  const canCreate = !!member;

  const allArticles = (firestoreArticles as Article[] || []).length > 0
    ? (firestoreArticles as Article[])
    : defaultArticles;

  const articles = allArticles.filter((a) => {
    const q = search.toLowerCase();
    const matchesSearch =
      a.title.toLowerCase().includes(q) ||
      (a.excerpt || '').toLowerCase().includes(q) ||
      (a.category || '').toLowerCase().includes(q);
    const matchesFilter =
      filter === 'all' ||
      (filter === 'published' && a.isPublished) ||
      (filter === 'drafts' && !a.isPublished);
    return matchesSearch && matchesFilter;
  });

  const handleDelete = async (articleId: string) => {
    const article = allArticles.find((a) => a.id === articleId);
    setDeleteTarget({ id: articleId, title: article?.title || 'this article' });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await fetch(`/api/portal/articles?id=${deleteTarget.id}`, { method: 'DELETE' });
    } catch {
      // Silently fail — article may already be gone
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  if (loading) {
    return <div className="flex justify-center py-16"><Spinner /></div>;
  }

  return (
    <>
    <div className="max-w-5xl mx-auto space-y-8 page-enter">
      <PageHeader
        title="Articles"
        subtitle="Stories and updates from the club."
        actions={
          canCreate ? <Button onClick={() => router.push('/portal/articles/new')}>Write an article</Button> : undefined
        }
      />


      <div className="flex flex-wrap items-center justify-between gap-4">
        {canManage ? (
          <Tabs
            tabs={[
              { id: 'all', label: 'All' },
              { id: 'published', label: 'Published' },
              { id: 'drafts', label: 'Drafts' },
            ]}
            activeTab={filter}
            onChange={(id) => setFilter(id as typeof filter)}
          />
        ) : (
          <span />
        )}
        <SearchInput value={search} onChange={setSearch} placeholder="Search articles" className="w-full sm:w-72" />
      </div>


      {articles.length === 0 ? (
        <EmptyState
          title="No articles yet"
          description={canManage ? 'Create your first article to share with the community.' : 'Articles and stories will appear here once published.'}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              canManage={!!canManage || (!!member && (article as any).author?.id === member.id && !article.isPublished)}
              onDelete={(id) => handleDelete(id)}
            />
          ))}
        </div>
      )}

    </div>{/* end page-enter */}

      {/* Delete confirmation modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Article" size="sm">
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
          Are you sure you want to delete <strong className="text-gray-900 dark:text-white">&quot;{deleteTarget?.title}&quot;</strong>?
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-500 mb-5">This action cannot be undone.</p>
        <div className="flex gap-2">
          <Button variant="danger" className="flex-1" loading={deleting} onClick={confirmDelete}>Delete</Button>
          <Button variant="ghost" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
        </div>
      </Modal>
    </>
  );
}
