import { render, screen, fireEvent } from '@testing-library/react';
import { InsightsExplorer } from './InsightsExplorer';
import type { ArticleDTO, InsightsPageDTO } from '@/types/pages';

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

const pageData: InsightsPageDTO = { seo: { title: 'Insights' } };

describe('InsightsExplorer', () => {
  it('reveals only the first page of articles initially', () => {
    const articles = Array.from({ length: 20 }, (_, i) => makeArticle(i + 1));
    render(
      <InsightsExplorer
        pageData={pageData}
        articles={articles}
        featuredArticle={null}
        popularArticles={[]}
        categories={[]}
      />
    );

    expect(screen.getByText('Article 1')).toBeInTheDocument();
    expect(screen.queryByText('Article 7')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load more articles' })).toBeInTheDocument();
  });

  it('reveals the next batch when the "Load more" fallback is used and announces progress', () => {
    const articles = Array.from({ length: 20 }, (_, i) => makeArticle(i + 1));
    render(
      <InsightsExplorer
        pageData={pageData}
        articles={articles}
        featuredArticle={null}
        popularArticles={[]}
        categories={[]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Load more articles' }));

    expect(screen.getByText('Article 7')).toBeInTheDocument();
    expect(screen.getByText('Showing 12 of 20 articles')).toBeInTheDocument();
  });

  it('hides the "Load more" control once every article is visible', () => {
    const articles = Array.from({ length: 6 }, (_, i) => makeArticle(i + 1));
    render(
      <InsightsExplorer
        pageData={pageData}
        articles={articles}
        featuredArticle={null}
        popularArticles={[]}
        categories={[]}
      />
    );

    expect(screen.queryByRole('button', { name: 'Load more articles' })).not.toBeInTheDocument();
  });
});
