import { render, screen } from '@testing-library/react';
import { Tag, getCategoryColors, getCategoryLabel } from './Tag';

describe('Tag', () => {
  it('renders the category name', () => {
    render(<Tag category="Compliance" />);
    expect(screen.getByText('Compliance')).toBeInTheDocument();
  });

  it('falls back to "Uncategorised" when there is no category', () => {
    render(<Tag category={null} />);
    expect(screen.getByText('Uncategorised')).toBeInTheDocument();
  });

  it('exposes the category name via getCategoryLabel', () => {
    expect(getCategoryLabel('Operations')).toBe('Operations');
    expect(getCategoryLabel(null)).toBe('Uncategorised');
  });

  it('assigns the same colours to the same category every time', () => {
    const first = getCategoryColors('New Customer Category');
    const second = getCategoryColors('New Customer Category');
    expect(first).toEqual(second);
  });

  it('is case-insensitive when assigning colours', () => {
    expect(getCategoryColors('Technology')).toEqual(getCategoryColors('technology'));
  });

  it('assigns a colour to any customer-created category name', () => {
    const colors = getCategoryColors('A Brand New Category A Customer Just Created');
    expect(colors.bgClass).toMatch(/^bg-cat-\d-bg$/);
    expect(colors.textClass).toMatch(/^text-cat-\d-text$/);
  });
});
