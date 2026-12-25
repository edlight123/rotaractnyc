import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getArticleBySlug } from '@/lib/firebase/queries';
import { formatDate } from '@/lib/utils/format';
import SafeHtml from '@/components/ui/SafeHtml';
import { SITE } from '@/lib/constants';
import { ogImage } from '@/lib/utils/ogImage';
import Badge from '@/components/ui/Badge';
import ArticleViewTracker from '@/components/public/ArticleViewTracker';
import ArticleLikeButton from '@/components/public/ArticleLikeButton';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return {};
  return {
    title: `${article.title} | News | ${SITE.shortName}`,
    description: article.excerpt?.slice(0, 160),
    openGraph: {
      title: article.title,
      description: article.excerpt?.slice(0, 160),
      url: `${SITE.url}/news/${slug}`,
      type: 'article',
      siteName: SITE.name,
      images: ogImage(article.coverImage, { alt: article.title }),
      ...(article.publishedAt && {
        publishedTime: article.publishedAt,
        authors: [article.author.name],
      }),
    },
    alternates: { canonical: `${SITE.url}/news/${slug}` },
  };
}

const categoryColors: Record<string, 'cranberry' | 'azure' | 'green' | 'gold' | 'gray'> = {
  Service: 'azure',
  Leadership: 'cranberry',
  International: 'green',
  Fellowship: 'gold',
};

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) notFound();

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    ...(article.coverImage && { image: article.coverImage }),
    author: {
      '@type': 'Person',
      name: article.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      url: SITE.url,
    },
    datePublished: article.publishedAt,
    mainEntityOfPage: `${SITE.url}/news/${slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      {/* Hero with optional cover image */}
      <section className="relative py-28 sm:py-36 bg-gradient-to-br from-cranberry-900 via-cranberry to-cranberry-800 text-white overflow-hidden">
        {article.coverImage && (
          <div className="absolute inset-0">
            <Image src={article.coverImage} alt="" fill className="object-cover opacity-20" sizes="100vw" priority />
            <div className="absolute inset-0 bg-gradient-to-t from-cranberry-900/90 via-cranberry-900/60 to-cranberry-900/80" />
          </div>
        )}
        <div className="container-page relative z-10">
          <Link href="/news" className="inline-flex items-center gap-1 text-cranberry-200 hover:text-white text-sm mb-6 transition-colors">
            <svg aria-hidden="true" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            Back to News
          </Link>
          <Badge variant={categoryColors[article.category] || 'gold'} className="mb-4">{article.category}</Badge>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold max-w-3xl">{article.title}</h1>
          <div className="mt-4 flex items-center gap-4 text-cranberry-200 text-sm">
            {article.author.photoURL && (
              <Image src={article.author.photoURL} alt={article.author.name} width={32} height={32} className="rounded-full border-2 border-cranberry-300" />
            )}
            <span>By {article.author.name}</span>
            {article.publishedAt && <span>{formatDate(article.publishedAt)}</span>}
            {article.viewCount != null && article.viewCount > 30 && <span>· {article.viewCount} views</span>}
          </div>
        </div>
      </section>

      {/* Tags */}
      {article.tags && article.tags.length > 0 && (
        <div className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
          <div className="container-page py-3 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span key={tag} className="text-xs bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">
          <SafeHtml
            html={article.content}
            as="article"
            className="max-w-3xl mx-auto prose prose-lg dark:prose-invert prose-headings:font-display prose-a:text-brand hover:prose-a:text-cranberry-700 prose-img:rounded-xl prose-img:shadow-lg"
          />

          {/* Share & engagement */}
          <div className="max-w-3xl mx-auto mt-12 pt-8 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <ArticleLikeButton slug={slug} initialLikeCount={article.likeCount ?? 0} />
              {article.viewCount != null && article.viewCount > 30 && (
                <span>👁 {article.viewCount} views</span>
              )}
            </div>
            <Link href="/news" className="text-sm text-brand hover:text-cranberry-700 font-medium transition-colors">
              ← More articles
            </Link>
          </div>

          {/* Track page view */}
          <ArticleViewTracker slug={slug} />
        </div>
      </section>
    </>
  );
}
