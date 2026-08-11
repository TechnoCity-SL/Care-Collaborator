import { useEffect } from 'react';
import type { GetStaticPaths, GetStaticProps, NextPage } from 'next';
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { generateNextSeo } from 'next-seo/pages';
import { ArticleLayout } from '@/components/templates/ArticleLayout';
import { ArticleBody } from '@/components/molecules/ArticleBody';
import { ListenToArticle } from '@/components/molecules/ListenToArticle';
import { Tag } from '@/components/atoms/Tag';
import { TagBadge } from '@/components/atoms/TagBadge';
import { fetchArticleBySlug, fetchAllArticleSlugs, fetchAdjacentArticles } from '@/repositories/insightsRepository';
import { fetchGlobal } from '@/repositories/globalRepository';
import { logger } from '@/utils/logger';
import { formatReadMeta } from '@/utils/formatReadMeta';
import type { ArticleDTO, ArticleNeighborDTO, GlobalDTO } from '@/types/pages';

interface ArticlePageProps {
  article: ArticleDTO;
  globalData: GlobalDTO;
  previousArticle: ArticleNeighborDTO | null;
  nextArticle: ArticleNeighborDTO | null;
}

const ArticlePage: NextPage<ArticlePageProps> = ({ article, previousArticle, nextArticle }) => {
  const date = new Date(article.publishedAt).toLocaleDateString('en-AU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const readMeta = formatReadMeta(article);

  useEffect(() => {
    const storageKey = `read-tracked:${article.slug}`;
    if (sessionStorage.getItem(storageKey)) return;
    sessionStorage.setItem(storageKey, '1');

    fetch('/api/track-read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: article.slug }),
    }).catch(() => {
      // Non-critical: a failed read-count ping shouldn't affect the reading experience.
    });
  }, [article.slug]);

  return (
    <>
      <Head>
        {generateNextSeo({
          title: article.seo?.title ?? article.title,
          description: article.seo?.description ?? article.excerpt,
          noindex: article.seo?.no_index,
          canonical: article.seo?.canonicalURL,
        })}
      </Head>

      <div className="bg-gradient-to-br from-blue-dark to-navy py-14">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center gap-3">
            <Tag category={article.category} />
            <span className="text-sm text-white/50">{date}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {article.title}
          </h1>
          {article.excerpt && (
            <p className="mt-4 text-lg text-white/70">{article.excerpt}</p>
          )}
          <div className="mt-6 flex items-center gap-4 text-sm text-white/50">
            {article.author && (
              <span>
                By {article.author}
                {article.author_role && `, ${article.author_role}`}
              </span>
            )}
            {readMeta && <span>{readMeta}</span>}
          </div>
          {article.tags && article.tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <TagBadge key={tag} label={tag} variant="dark" />
              ))}
            </div>
          )}
          <ListenToArticle body={article.body} className="mt-6" />
        </div>
      </div>

      {article.cover_image?.url && (
        <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="relative aspect-[16/9] overflow-hidden rounded-2xl shadow-lg">
            <Image
              src={article.cover_image.url}
              alt={article.cover_image.alternativeText ?? article.title}
              fill
              sizes="(min-width: 1024px) 768px, 100vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      )}

      <ArticleLayout>
        <ArticleBody body={article.body} />

        {(previousArticle || nextArticle) && (
          <nav
            aria-label="More articles"
            className="mt-12 flex flex-col gap-6 border-t border-border pt-8 sm:flex-row sm:items-start sm:justify-between sm:gap-8"
          >
            {previousArticle ? (
              <Link
                href={`/insights/${previousArticle.slug}`}
                className="group flex flex-col gap-1 sm:max-w-[45%]"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                  ← Previous
                </span>
                <span className="font-body text-sm font-medium text-text-dark transition-colors group-hover:text-blue">
                  {previousArticle.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
            {nextArticle ? (
              <Link
                href={`/insights/${nextArticle.slug}`}
                className="group flex flex-col gap-1 sm:max-w-[45%] sm:text-right"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Next →
                </span>
                <span className="font-body text-sm font-medium text-text-dark transition-colors group-hover:text-blue">
                  {nextArticle.title}
                </span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}

        <div className="mt-8 border-t border-border pt-8">
          <Link
            href="/insights"
            className="text-sm font-semibold text-green hover:text-green-dark transition-colors"
          >
            ← Back to Insights
          </Link>
        </div>
      </ArticleLayout>
    </>
  );
};

export const getStaticPaths: GetStaticPaths = async () => {
  try {
    const slugs = await fetchAllArticleSlugs();
    return {
      paths: slugs.map((slug) => ({ params: { slug } })),
      fallback: 'blocking',
    };
  } catch (error) {
    logger.error('Failed to fetch article slugs', { error });
    return { paths: [], fallback: 'blocking' };
  }
};

export const getStaticProps: GetStaticProps<ArticlePageProps> = async ({ params, draftMode }) => {
  const slug = params?.slug;
  if (typeof slug !== 'string') return { notFound: true };

  try {
    const [article, globalData] = await Promise.all([
      fetchArticleBySlug(slug, draftMode),
      fetchGlobal(),
    ]);
    if (!article) return { notFound: true };

    const { previous: previousArticle, next: nextArticle } = await fetchAdjacentArticles(
      article.slug,
      article.publishedAt
    );

    return {
      props: { article, globalData, previousArticle, nextArticle },
      revalidate: 3600,
    };
  } catch (error) {
    logger.error('Failed to fetch article', { error, slug });
    return { notFound: true };
  }
};

export default ArticlePage;
