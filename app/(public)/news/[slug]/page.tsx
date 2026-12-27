import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getArticleBySlug, getPublishedArticles } from '@/lib/firebase/queries';
import { formatDate } from '@/lib/utils/format';
import SafeHtml from '@/components/ui/SafeHtml';
import { SITE } from '@/lib/constants';
import { ogImage } from '@/lib/utils/ogImage';
import HeroSection from '@/components/public/HeroSection';
import StoryCard from '@/components/public/StoryCard';
import { coverImage } from '@/lib/media/covers';
import ArticleViewTracker from '@/components/public/ArticleViewTracker';
import FollowLinks from '@/components/public/FollowLinks';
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

export default async function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [article, all] = await Promise.all([getArticleBySlug(slug), getPublishedArticles()]);

  if (!article) notFound();

  const more = all.filter((other) => other.slug !== slug).slice(0, 3);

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
      <HeroSection title={article.title} image={coverImage(article.coverImage)} imagePosition="50% 35%">
        <p className="-mt-3 text-white/90">
          {[article.category, article.publishedAt && formatDate(article.publishedAt)].filter(Boolean).join(', ')}
        </p>
      </HeroSection>

      <section className="section-padding bg-white dark:bg-gray-950">
        <div className="container-page">
          <div className="mx-auto max-w-2xl">
            <Link href="/news" className="inline-block py-2 font-semibold text-brand hover:underline">All stories</Link>
            <SafeHtml
              html={article.content}
              as="article"
              className="prose prose-lg mt-4 max-w-none leading-relaxed dark:prose-invert prose-headings:font-display prose-a:text-cranberry dark:prose-a:text-cranberry-300 prose-img:rounded-2xl"
            />
            <div className="mt-10 flex items-center justify-between gap-6">
              <p className="text-sm text-gray-600 dark:text-gray-400">By {article.author.name}</p>
              <ArticleLikeButton slug={slug} initialLikeCount={article.likeCount ?? 0} />
            </div>
            <div className="mt-10 rounded-2xl bg-gray-50 p-6 dark:bg-gray-900 sm:p-8">
              <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">Follow along between suppers</h2>
              <p className="mt-2 text-gray-600 dark:text-gray-400">We post photos and upcoming events on Instagram and LinkedIn.</p>
              <FollowLinks className="mt-5" />
            </div>
          </div>
          <ArticleViewTracker slug={slug} />
        </div>
      </section>

      {more.length > 0 && (
        <section aria-labelledby="more-heading" className="section-padding bg-gray-50 dark:bg-gray-900">
          <div className="container-page">
            <h2 id="more-heading" className="font-display text-3xl font-bold text-gray-900 dark:text-white">More stories</h2>
            <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((other) => (
                <StoryCard key={other.id} article={other} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
