import { strapiGet } from '@/lib/strapi';
import { fetchReadCounts } from '@/repositories/readCountsRepository';
import { fetchAllArticles, fetchAllArticleSlugs, fetchAdjacentArticles } from './insightsRepository';
import type { ArticleDTO } from '@/types/pages';

jest.mock('@/lib/strapi');
// Mocked via a factory (not bare jest.mock) so the real module — which reads
// Supabase env vars at import time via '@/lib/supabaseAdmin' — never loads.
jest.mock('@/repositories/readCountsRepository', () => ({
  fetchReadCounts: jest.fn(),
}));

const mockedStrapiGet = strapiGet as jest.MockedFunction<typeof strapiGet>;
const mockedFetchReadCounts = fetchReadCounts as jest.MockedFunction<typeof fetchReadCounts>;

function makeArticle(id: number): ArticleDTO {
  return {
    id,
    documentId: `doc-${id}`,
    title: `Article ${id}`,
    slug: `article-${id}`,
    body: 'Some body text.',
    category: 'Operations',
    featured: false,
    popular: false,
    publishedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('fetchAllArticles', () => {
  beforeEach(() => {
    mockedStrapiGet.mockReset();
    mockedFetchReadCounts.mockResolvedValue({});
  });

  it('pages through Strapi in batches of 100 until every article is fetched', async () => {
    const page1 = Array.from({ length: 100 }, (_, i) => makeArticle(i + 1));
    const page2 = Array.from({ length: 45 }, (_, i) => makeArticle(i + 101));

    mockedStrapiGet
      .mockResolvedValueOnce({ data: page1, meta: { pagination: { total: 145 } } })
      .mockResolvedValueOnce({ data: page2, meta: { pagination: { total: 145 } } });

    const articles = await fetchAllArticles();

    expect(articles).toHaveLength(145);
    expect(mockedStrapiGet).toHaveBeenCalledTimes(2);
    expect(mockedStrapiGet.mock.calls[0][0]).toContain('pagination[page]=1');
    expect(mockedStrapiGet.mock.calls[0][0]).toContain('pagination[pageSize]=100');
    expect(mockedStrapiGet.mock.calls[1][0]).toContain('pagination[page]=2');
  });

  it('makes a single request when everything fits in one page', async () => {
    const page1 = Array.from({ length: 12 }, (_, i) => makeArticle(i + 1));
    mockedStrapiGet.mockResolvedValueOnce({ data: page1, meta: { pagination: { total: 12 } } });

    const articles = await fetchAllArticles();

    expect(articles).toHaveLength(12);
    expect(mockedStrapiGet).toHaveBeenCalledTimes(1);
  });

  it('does not loop forever when there are no articles', async () => {
    mockedStrapiGet.mockResolvedValueOnce({ data: [], meta: { pagination: { total: 0 } } });

    const articles = await fetchAllArticles();

    expect(articles).toHaveLength(0);
    expect(mockedStrapiGet).toHaveBeenCalledTimes(1);
  });
});

describe('fetchAllArticleSlugs', () => {
  beforeEach(() => {
    mockedStrapiGet.mockReset();
  });

  it('pages through Strapi in batches of 100 until every slug is fetched', async () => {
    const page1 = Array.from({ length: 100 }, (_, i) => ({ slug: `article-${i + 1}` }));
    const page2 = Array.from({ length: 45 }, (_, i) => ({ slug: `article-${i + 101}` }));

    mockedStrapiGet
      .mockResolvedValueOnce({ data: page1, meta: { pagination: { total: 145 } } })
      .mockResolvedValueOnce({ data: page2, meta: { pagination: { total: 145 } } });

    const slugs = await fetchAllArticleSlugs();

    expect(slugs).toHaveLength(145);
    expect(slugs[0]).toBe('article-1');
    expect(slugs[144]).toBe('article-145');
    expect(mockedStrapiGet).toHaveBeenCalledTimes(2);
    expect(mockedStrapiGet.mock.calls[0][0]).toContain('pagination[page]=1');
    expect(mockedStrapiGet.mock.calls[0][0]).toContain('pagination[pageSize]=100');
    expect(mockedStrapiGet.mock.calls[1][0]).toContain('pagination[page]=2');
  });

  it('makes a single request when everything fits in one page', async () => {
    const page1 = Array.from({ length: 12 }, (_, i) => ({ slug: `article-${i + 1}` }));
    mockedStrapiGet.mockResolvedValueOnce({ data: page1, meta: { pagination: { total: 12 } } });

    const slugs = await fetchAllArticleSlugs();

    expect(slugs).toHaveLength(12);
    expect(mockedStrapiGet).toHaveBeenCalledTimes(1);
  });

  it('does not loop forever when there are no articles', async () => {
    mockedStrapiGet.mockResolvedValueOnce({ data: [], meta: { pagination: { total: 0 } } });

    const slugs = await fetchAllArticleSlugs();

    expect(slugs).toHaveLength(0);
    expect(mockedStrapiGet).toHaveBeenCalledTimes(1);
  });
});

describe('fetchAdjacentArticles', () => {
  beforeEach(() => {
    mockedStrapiGet.mockReset();
  });

  it('returns the older article as previous and the newer article as next', async () => {
    mockedStrapiGet
      .mockResolvedValueOnce({ data: [{ slug: 'older-article', title: 'Older Article' }] })
      .mockResolvedValueOnce({ data: [{ slug: 'newer-article', title: 'Newer Article' }] });

    const result = await fetchAdjacentArticles('current-article', '2026-06-01T00:00:00.000Z');

    expect(result.previous).toEqual({ slug: 'older-article', title: 'Older Article' });
    expect(result.next).toEqual({ slug: 'newer-article', title: 'Newer Article' });

    const [previousQuery, nextQuery] = mockedStrapiGet.mock.calls.map((call) => call[0]);
    expect(previousQuery).toContain('filters[publishedAt][$lte]=2026-06-01T00%3A00%3A00.000Z');
    expect(previousQuery).toContain('sort=publishedAt:desc');
    expect(previousQuery).toContain('filters[slug][$ne]=current-article');
    expect(nextQuery).toContain('filters[publishedAt][$gte]=2026-06-01T00%3A00%3A00.000Z');
    expect(nextQuery).toContain('sort=publishedAt:asc');
  });

  it('returns previous: null for the oldest article', async () => {
    mockedStrapiGet
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [{ slug: 'newer-article', title: 'Newer Article' }] });

    const result = await fetchAdjacentArticles('oldest-article', '2026-01-01T00:00:00.000Z');

    expect(result.previous).toBeNull();
    expect(result.next).toEqual({ slug: 'newer-article', title: 'Newer Article' });
  });

  it('returns next: null for the newest article', async () => {
    mockedStrapiGet
      .mockResolvedValueOnce({ data: [{ slug: 'older-article', title: 'Older Article' }] })
      .mockResolvedValueOnce({ data: [] });

    const result = await fetchAdjacentArticles('newest-article', '2026-12-01T00:00:00.000Z');

    expect(result.previous).toEqual({ slug: 'older-article', title: 'Older Article' });
    expect(result.next).toBeNull();
  });
});
