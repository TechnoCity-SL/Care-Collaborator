import type { GetStaticProps, NextPage } from 'next';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';
import { InsightsExplorer } from '@/components/organisms/InsightsExplorer';
import {
  fetchInsightsPage,
  fetchArticles,
  fetchFeaturedArticle,
  fetchPopularArticles,
  fetchCategories,
} from '@/repositories/insightsRepository';
import { fetchGlobal } from '@/repositories/globalRepository';
import { logger } from '@/utils/logger';
import type { InsightsPageDTO, ArticleDTO, CategoryDTO, GlobalDTO } from '@/types/pages';

interface InsightsIndexPageProps {
  pageData: InsightsPageDTO;
  globalData: GlobalDTO;
  featuredArticle: ArticleDTO | null;
  articles: ArticleDTO[];
  popularArticles: ArticleDTO[];
  categories: CategoryDTO[];
}

const InsightsIndexPage: NextPage<InsightsIndexPageProps> = ({
  pageData,
  featuredArticle,
  articles,
  popularArticles,
  categories,
}) => {
  return (
    <>
      <Head>
        {generateNextSeo({
          title: pageData.seo.title,
          description: pageData.seo.description,
          noindex: pageData.seo.no_index,
          canonical: pageData.seo.canonicalURL,
        })}
      </Head>

      <InsightsExplorer
        pageData={pageData}
        articles={articles}
        featuredArticle={featuredArticle}
        popularArticles={popularArticles}
        categories={categories}
      />
    </>
  );
};

export const getStaticProps: GetStaticProps<InsightsIndexPageProps> = async (context) => {
  try {
    const [pageData, globalData, featuredArticle, { articles }, popularArticles, categories] = await Promise.all([
      fetchInsightsPage(context.draftMode),
      fetchGlobal(),
      fetchFeaturedArticle(),
      fetchArticles({ pageSize: 60 }),
      fetchPopularArticles(),
      fetchCategories(),
    ]);
    return {
      props: { pageData, globalData, featuredArticle, articles, popularArticles, categories },
      revalidate: 3600,
    };
  } catch (error) {
    logger.error('Failed to fetch insights page data', { error });
    return { notFound: true };
  }
};

export default InsightsIndexPage;
