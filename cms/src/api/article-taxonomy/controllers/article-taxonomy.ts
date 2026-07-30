import type { Core } from '@strapi/strapi';

function uniqueSorted(values: unknown[]): string[] {
  const strings = values.filter(
    (value): value is string => typeof value === 'string' && value.trim().length > 0
  );
  return Array.from(new Set(strings)).sort((a, b) => a.localeCompare(b));
}

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async categories(ctx: any) {
    const articles = await strapi.db.query('api::article.article').findMany({
      select: ['category'],
      where: { publishedAt: { $notNull: true } },
    });
    ctx.body = { data: uniqueSorted(articles.map((article) => article.category)) };
  },

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async tags(ctx: any) {
    const articles = await strapi.db.query('api::article.article').findMany({
      select: ['tags'],
      where: { publishedAt: { $notNull: true } },
    });
    const allTags = articles.flatMap((article) => (Array.isArray(article.tags) ? article.tags : []));
    ctx.body = { data: uniqueSorted(allTags) };
  },
});
