import { render, screen } from '@testing-library/react';
import { Tag, getCategoryColors, getCategoryLabel } from './Tag';
import type { CategoryDTO } from '@/types/pages';

function makeCategory(overrides: Partial<CategoryDTO> = {}): CategoryDTO {
  return { id: 1, documentId: 'doc-1', name: 'Technology', slug: 'technology', ...overrides };
}

describe('Tag', () => {
  it('renders the category name', () => {
    render(<Tag category={makeCategory({ name: 'Compliance', slug: 'compliance' })} />);
    expect(screen.getByText('Compliance')).toBeInTheDocument();
  });

  it('exposes the category name via getCategoryLabel', () => {
    expect(getCategoryLabel(makeCategory({ name: 'Operations' }))).toBe('Operations');
  });

  it('assigns the same colours to the same slug every time', () => {
    const first = getCategoryColors('new-customer-category');
    const second = getCategoryColors('new-customer-category');
    expect(first).toEqual(second);
  });

  it('assigns a colour to slugs outside the original fixed category list', () => {
    const colors = getCategoryColors('a-brand-new-category-a-customer-just-created');
    expect(colors.bgClass).toMatch(/^bg-cat-\d-bg$/);
    expect(colors.textClass).toMatch(/^text-cat-\d-text$/);
  });
});
