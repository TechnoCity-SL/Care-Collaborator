import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  afterEach(() => {
    delete window.Calendly;
  });

  it('renders a link when href is provided', () => {
    render(<Button label="Learn more" href="/about" />);

    const link = screen.getByRole('link', { name: 'Learn more' });
    expect(link).toHaveAttribute('href', '/about');
  });

  it('opens the Calendly popup when the CMS-configured URL is /book-demo', () => {
    const initPopupWidget = jest.fn();
    window.Calendly = { initPopupWidget };

    render(<Button label="Book a 30-minute demo" href="/book-demo" />);

    const trigger = screen.getByRole('button', { name: 'Book a 30-minute demo' });
    expect(trigger).not.toHaveAttribute('href');

    fireEvent.click(trigger);
    expect(initPopupWidget).toHaveBeenCalledWith({ url: expect.any(String) });
  });

  it('tolerates a trailing slash on the booking URL', () => {
    const initPopupWidget = jest.fn();
    window.Calendly = { initPopupWidget };

    render(<Button label="Book a demo" href="/book-demo/" />);
    fireEvent.click(screen.getByRole('button', { name: 'Book a demo' }));

    expect(initPopupWidget).toHaveBeenCalled();
  });

  it('does not intercept an external link that happens to end in /book-demo', () => {
    render(<Button label="Book a demo" href="https://example.com/book-demo" isExternal />);

    const link = screen.getByRole('link', { name: 'Book a demo' });
    expect(link).toHaveAttribute('href', 'https://example.com/book-demo');
  });
});
