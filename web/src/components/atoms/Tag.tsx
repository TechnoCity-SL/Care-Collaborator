interface TagProps {
  category: string | null;
  className?: string;
}

interface CategoryColors {
  bgClass: string;
  textClass: string;
}

// Categories are free text, customer-managed in the CMS (no fixed list), so colour is
// derived deterministically from the name rather than looked up from a per-category map.
const CATEGORY_COLOR_PALETTE: CategoryColors[] = [
  { bgClass: 'bg-cat-1-bg', textClass: 'text-cat-1-text' },
  { bgClass: 'bg-cat-2-bg', textClass: 'text-cat-2-text' },
  { bgClass: 'bg-cat-3-bg', textClass: 'text-cat-3-text' },
  { bgClass: 'bg-cat-4-bg', textClass: 'text-cat-4-text' },
  { bgClass: 'bg-cat-5-bg', textClass: 'text-cat-5-text' },
  { bgClass: 'bg-cat-6-bg', textClass: 'text-cat-6-text' },
  { bgClass: 'bg-cat-7-bg', textClass: 'text-cat-7-text' },
];

function hashCategoryName(name: string): number {
  const normalized = name.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getCategoryColors(name: string): CategoryColors {
  return CATEGORY_COLOR_PALETTE[hashCategoryName(name) % CATEGORY_COLOR_PALETTE.length];
}

export function getCategoryLabel(category: string | null): string {
  return category?.trim() || 'Uncategorised';
}

export function Tag({ category, className = '' }: TagProps) {
  const { bgClass, textClass } = category
    ? getCategoryColors(category)
    : { bgClass: 'bg-surface-alt', textClass: 'text-muted' };
  return (
    <span
      className={`inline-flex items-center rounded-full px-4 py-1 text-xs font-semibold uppercase tracking-wide ${bgClass} ${textClass} ${className}`}
    >
      {getCategoryLabel(category)}
    </span>
  );
}
