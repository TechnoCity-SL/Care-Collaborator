import { strapiGet } from '@/lib/strapi';
import { fetchReadCounts } from '@/repositories/readCountsRepository';
import { calculateReadTime } from '@/utils/readTime';
import type { InsightsPageDTO, ArticleDTO, ArticleNeighborDTO } from '@/types/pages';

// Read counts are tracked live in Supabase (see /api/track-read), independent of
// Strapi, so incrementing a read never has to wake the (scale-to-zero) CMS.
//
// read_time is CMS-authored but optional — if an editor hasn't set it, it's
// derived from the article body length so new articles never ship without one.
async function withReadMeta(articles: ArticleDTO[]): Promise<ArticleDTO[]> {
  if (articles.length === 0) return articles;
  const counts = await fetchReadCounts(articles.map((article) => article.slug));
  return articles.map((article) => ({
    ...article,
    read_count: counts[article.slug] ?? 0,
    read_time: article.read_time ?? calculateReadTime(article.body),
  }));
}

export async function fetchInsightsPage(draft = false): Promise<InsightsPageDTO> {
  const response = await strapiGet<{ data: InsightsPageDTO }>(
    '/insights-page' +
      '?populate[hero_banner][populate][primary_cta]=*' +
      '&populate[hero_banner][populate][secondary_cta]=*' +
      '&populate[hero_banner][populate][bg_image][fields][0]=url' +
      '&populate[hero_banner][populate][bg_image][fields][1]=alternativeText' +
      '&populate[hero_banner][populate][bg_image][fields][2]=width' +
      '&populate[hero_banner][populate][bg_image][fields][3]=height' +
      '&populate[hero_banner][populate][badges]=*' +
      '&populate[hero_banner][populate][clouds][populate][image][fields][0]=url' +
      '&populate[hero_banner][populate][clouds][populate][image][fields][1]=alternativeText' +
      '&populate[hero_banner][populate][clouds][populate][image][fields][2]=width' +
      '&populate[hero_banner][populate][clouds][populate][image][fields][3]=height' +
      '&populate[sidebar_cta_primary]=*' +
      '&populate[sidebar_cta_secondary]=*' +
      '&populate[seo][fields][0]=title' +
      '&populate[seo][fields][1]=description' +
      '&populate[seo][fields][2]=no_index' +
      '&populate[seo][fields][3]=canonicalURL',
    { draft }
  );
  return response.data;
}

const COVER_IMAGE_POPULATE =
  '&populate[cover_image][fields][0]=url' +
  '&populate[cover_image][fields][1]=alternativeText' +
  '&populate[cover_image][fields][2]=width' +
  '&populate[cover_image][fields][3]=height';

export async function fetchArticles(params?: {
  page?: number;
  pageSize?: number;
}): Promise<{ articles: ArticleDTO[]; total: number }> {
  const page = params?.page ?? 1;
  const pageSize = params?.pageSize ?? 60;
  const response = await strapiGet<{
    data: ArticleDTO[];
    meta: { pagination: { total: number } };
  }>(
    '/articles' +
      '?sort=publishedAt:desc' +
      `&pagination[page]=${page}` +
      `&pagination[pageSize]=${pageSize}` +
      '&populate[seo][fields][0]=title' +
      '&populate[seo][fields][1]=description' +
      COVER_IMAGE_POPULATE
  );
  return {
    articles: await withReadMeta(response.data),
    total: response.meta.pagination.total,
  };
}

// Strapi's REST API caps pagination[pageSize] at 100 per request
// (see cms/config/api.ts `pagination.maxLimit`), so listing every article —
// there are 100+ — means paging through in batches rather than one fetch.
const STRAPI_MAX_PAGE_SIZE = 100;

export async function fetchAllArticles(): Promise<ArticleDTO[]> {
  const articles: ArticleDTO[] = [];
  let page = 1;
  let total = Infinity;

  while (articles.length < total) {
    const response = await fetchArticles({ page, pageSize: STRAPI_MAX_PAGE_SIZE });
    if (response.articles.length === 0) break;
    articles.push(...response.articles);
    total = response.total;
    page += 1;
  }

  return articles;
}

export async function fetchFeaturedArticle(): Promise<ArticleDTO | null> {
  const response = await strapiGet<{ data: ArticleDTO[] }>(
    '/articles?filters[featured][$eq]=true&pagination[pageSize]=1' + COVER_IMAGE_POPULATE
  );
  const [article] = await withReadMeta(response.data);
  return article ?? null;
}

export async function fetchPopularArticles(): Promise<ArticleDTO[]> {
  const response = await strapiGet<{ data: ArticleDTO[] }>(
    '/articles?filters[popular][$eq]=true&pagination[pageSize]=4&sort=publishedAt:desc' + COVER_IMAGE_POPULATE
  );
  return withReadMeta(response.data);
}

export async function fetchArticleBySlug(slug: string, draft = false): Promise<ArticleDTO | null> {
  const response = await strapiGet<{ data: ArticleDTO[] }>(
    `/articles?filters[slug][$eq]=${encodeURIComponent(slug)}` +
      '&populate[seo][fields][0]=title' +
      '&populate[seo][fields][1]=description' +
      '&populate[seo][fields][2]=no_index' +
      '&populate[seo][fields][3]=canonicalURL' +
      COVER_IMAGE_POPULATE,
    { draft }
  );
  const [article] = await withReadMeta(response.data);
  return article ?? null;
}

// "Previous" is the article published just before this one (older), "next" is
// the one published just after (newer) — matches the reading order shown on
// the Insights listing, which sorts publishedAt:desc. Queried directly via
// Strapi filters rather than fetching the whole article list, so this stays
// a cheap, constant-size request regardless of how many articles exist.
export async function fetchAdjacentArticles(
  slug: string,
  publishedAt: string
): Promise<{ previous: ArticleNeighborDTO | null; next: ArticleNeighborDTO | null }> {
  const fields = '&fields[0]=slug&fields[1]=title';
  const excludeSelf = `&filters[slug][$ne]=${encodeURIComponent(slug)}`;

  const [previousResponse, nextResponse] = await Promise.all([
    strapiGet<{ data: ArticleNeighborDTO[] }>(
      `/articles?filters[publishedAt][$lte]=${encodeURIComponent(publishedAt)}${excludeSelf}` +
        `&sort=publishedAt:desc&pagination[pageSize]=1${fields}`
    ),
    strapiGet<{ data: ArticleNeighborDTO[] }>(
      `/articles?filters[publishedAt][$gte]=${encodeURIComponent(publishedAt)}${excludeSelf}` +
        `&sort=publishedAt:asc&pagination[pageSize]=1${fields}`
    ),
  ]);

  return {
    previous: previousResponse.data[0] ?? null,
    next: nextResponse.data[0] ?? null,
  };
}

export async function fetchAllArticleSlugs(): Promise<string[]> {
  const slugs: string[] = [];
  let page = 1;
  let total = Infinity;

  while (slugs.length < total) {
    const response = await strapiGet<{
      data: Pick<ArticleDTO, 'slug'>[];
      meta: { pagination: { total: number } };
    }>(`/articles?fields[0]=slug&pagination[page]=${page}&pagination[pageSize]=${STRAPI_MAX_PAGE_SIZE}`);
    if (response.data.length === 0) break;
    slugs.push(...response.data.map((a) => a.slug));
    total = response.meta.pagination.total;
    page += 1;
  }

  return slugs;
}

export async function fetchCategories(): Promise<string[]> {
  const response = await strapiGet<{ data: string[] }>('/article-taxonomy/categories');
  return response.data;
}
