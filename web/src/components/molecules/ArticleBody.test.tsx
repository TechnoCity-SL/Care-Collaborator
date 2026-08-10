import { render, screen } from '@testing-library/react';
import { ArticleBody } from './ArticleBody';

describe('ArticleBody', () => {
  it('renders a bare URL as a styled, clickable link', () => {
    render(<ArticleBody body="See https://lasa.asn.au/news/home-care-not-keeping-up-with-demand/ for details." />);
    const link = screen.getByRole('link', { name: 'https://lasa.asn.au/news/home-care-not-keeping-up-with-demand/' });
    expect(link).toHaveAttribute('href', 'https://lasa.asn.au/news/home-care-not-keeping-up-with-demand/');
    expect(link.className).toContain('underline');
  });

  it('renders markdown link syntax as a styled, clickable link', () => {
    render(<ArticleBody body="[Care Collaborator](https://www.carecollaborator.com.au)" />);
    const link = screen.getByRole('link', { name: 'Care Collaborator' });
    expect(link).toHaveAttribute('href', 'https://www.carecollaborator.com.au');
    expect(link.className).toContain('underline');
  });

  it('opens external links in a new tab with safe rel attributes', () => {
    render(<ArticleBody body="https://www.carecollaborator.com.au" />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('renders a GFM pipe table as a styled HTML table', () => {
    const body = ['| Service | Standard Hours |', '| --- | --- |', '| Personal care | $ |'].join('\n');
    render(<ArticleBody body={body} />);

    const table = screen.getByRole('table');
    expect(table.className).toContain('border-collapse');

    const columnHeader = screen.getByRole('columnheader', { name: 'Standard Hours' });
    expect(columnHeader).toHaveAttribute('scope', 'col');

    expect(screen.getByRole('cell', { name: 'Personal care' })).toBeInTheDocument();
  });
});
