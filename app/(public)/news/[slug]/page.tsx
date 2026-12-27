import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getArticleBySlug, getPublishedArticles } from '@/lib/firebase/queries';
import { formatDate } from '@/lib/utils/format';
import SafeHtml from '@/components/ui/SafeHtml';
import { cn } from '@/lib/utils/cn';
import { storyRows } from '@/lib/utils/storyRows';
import { SITE } from '@/lib/constants';
import { ogImage } from '@/lib/utils/ogImage';
import HeroSection from '@/components/public/HeroSection';
import StoryCard from '@/components/public/StoryCard';
import { coverImage } from '@/lib/media/covers';
import ArticleViewTracker from '@/components/public/ArticleViewTracker';
import FollowLinks from '@/components/public/FollowLinks';
import ArticleLikeButton from '@/components/public/ArticleLikeButton';

export const revalidate = 300;

/**
 * Without this, Next.js renders the page from the database on every visit and
 * `revalidate` has no effect. An empty list means: build each page on its first
 * visit, then serve the saved copy until it is due for a refresh.
 */
export function generateStaticParams() {
  return [];
}

const prose =
  'prose prose-lg leading-relaxed dark:prose-invert prose-headings:font-display prose-a:text-cranberry dark:prose-a:text-cranberry-300 prose-img:rounded-2xl prose-h2:mt-0 prose-h2:text-balance lg:prose-h2:text-4xl';
const trim = '[&>:first-child]:mt-0 [&>:last-child]:mb-0';
/** The opening paragraph is set larger, with the rest of the introduction beside it. */
const introProse =
  'max-w-none lg:columns-2 lg:gap-14 [&>*]:break-inside-avoid lg:[&>p:first-child]:text-2xl lg:[&>p:first-child]:leading-relaxed lg:[&>p:first-child]:text-gray-900 dark:lg:[&>p:first-child]:text-white';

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

  const rows = storyRows(article.content ?? '');
  const hasPhotos = rows.some((row) => row.figure);

  const byline = <p className="text-sm text-gray-600 dark:text-gray-400">By {article.author.name}</p>;
  const like = <ArticleLikeButton slug={slug} initialLikeCount={article.likeCount ?? 0} />;
  const follow = (
    <div>
      <h2 className="font-display text-xl font-bold text-gray-900 dark:text-white">Follow along between suppers</h2>
      <p className="mt-2 text-gray-600 dark:text-gray-400">We post photos and upcoming events on Instagram and LinkedIn.</p>
    </div>
  );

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
          <Link href="/news" className="inline-block py-2 font-semibold text-brand hover:underline">All stories</Link>
          {hasPhotos ? (
            <>
              <article className="mt-4 space-y-14 lg:space-y-28">
                {rows.map((row, i) => {
                  if (!row.figure) {
                    return (
                      <SafeHtml key={i} html={row.text} className={cn(prose, trim, i === 0 ? introProse : 'max-w-3xl')} />
                    );
                  }
                  // A photo that continues a section gets the full width, with its text underneath.
                  if (i > 0 && !/<h2[\s>]/i.test(row.text)) {
                    return (
                      <div key={i} className="grid gap-y-8 lg:grid-cols-2 lg:gap-x-14">
                        <SafeHtml html={row.text} className={cn(prose, trim, 'max-w-none lg:row-start-2', !row.after && 'lg:col-span-2')} />
                        <SafeHtml
                          html={row.figure}
                          className={cn(prose, 'max-w-none lg:col-span-2 lg:row-start-1 [&_figure]:my-0 [&_img]:w-full lg:[&_img]:aspect-[2/1] lg:[&_img]:object-cover')}
                        />
                        {row.after && <SafeHtml html={row.after} className={cn(prose, trim, 'max-w-none lg:row-start-2')} />}
                      </div>
                    );
                  }
                  return (
                    <div key={i} className="grid gap-y-8 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-14 lg:gap-y-0">
                      <SafeHtml html={row.text} className={cn(prose, trim, 'max-w-none lg:col-span-5 lg:row-start-2')} />
                      <SafeHtml
                        html={row.figure}
                        className={cn(prose, 'max-w-none lg:col-span-7 lg:col-start-6 lg:row-span-4 lg:row-start-1 [&_figure]:my-0 [&_img]:w-full')}
                      />
                      {row.after && (
                        <SafeHtml html={row.after} className={cn(prose, trim, 'max-w-none lg:col-span-5 lg:row-start-3 lg:mt-6')} />
                      )}
                    </div>
                  );
                })}
              </article>
              <div className="mt-14 flex items-center justify-between gap-6">
                {byline}
                {like}
              </div>
              <div className="mt-8 flex flex-col gap-6 rounded-2xl bg-gray-50 p-6 dark:bg-gray-900 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
                {follow}
                <FollowLinks className="shrink-0" />
              </div>
            </>
          ) : (
            <div className="mt-4 grid gap-10 lg:grid-cols-12 lg:gap-x-14">
              <SafeHtml html={article.content} as="article" className={cn(prose, trim, 'max-w-none lg:prose-xl lg:col-span-8')} />
              <aside className="space-y-8 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
                <div className="flex items-center justify-between gap-6">
                  {byline}
                  {like}
                </div>
                <div className="space-y-5 rounded-2xl bg-gray-50 p-6 dark:bg-gray-900">
                  {follow}
                  <FollowLinks />
                </div>
              </aside>
            </div>
          )}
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
