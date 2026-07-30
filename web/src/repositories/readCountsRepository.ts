import { supabaseAdmin } from '@/lib/supabaseAdmin';

interface ArticleReadRow {
  slug: string;
  count: number;
}

export async function fetchReadCounts(slugs: string[]): Promise<Record<string, number>> {
  if (slugs.length === 0) return {};

  const { data, error } = await supabaseAdmin
    .from('article_reads')
    .select('slug, count')
    .in('slug', slugs);

  if (error) {
    throw new Error(`Failed to fetch read counts: ${error.message}`);
  }

  return Object.fromEntries((data as ArticleReadRow[] | null ?? []).map((row) => [row.slug, row.count]));
}

export async function incrementReadCount(slug: string): Promise<void> {
  const { error } = await supabaseAdmin.rpc('increment_article_read', { article_slug: slug });

  if (error) {
    throw new Error(`Failed to increment read count: ${error.message}`);
  }
}
