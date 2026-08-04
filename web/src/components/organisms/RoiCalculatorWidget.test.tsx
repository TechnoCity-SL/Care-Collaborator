import { render, screen, fireEvent } from '@testing-library/react';
import { RoiCalculatorWidget } from './RoiCalculatorWidget';
import { calculateRoi, DEFAULT_INPUTS, formatCurrency, PACKAGE_TIERS } from '@/lib/roiCalculator';

describe('RoiCalculatorWidget', () => {
  it('renders both panels with the default result', () => {
    render(<RoiCalculatorWidget />);

    expect(screen.getByText('Tell us about your organisation')).toBeInTheDocument();
    expect(screen.getByText('If you switched on Care Collaborator…')).toBeInTheDocument();

    const defaultResult = calculateRoi(DEFAULT_INPUTS);
    expect(screen.getByText(formatCurrency(defaultResult.monthlyProfit))).toBeInTheDocument();
  });

  it('updates the result when the package level changes', () => {
    render(<RoiCalculatorWidget />);

    const select = screen.getByLabelText('Average package value') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: PACKAGE_TIERS[2].id } });

    const expected = calculateRoi({ ...DEFAULT_INPUTS, packageLevelId: PACKAGE_TIERS[2].id });
    expect(screen.getByText(formatCurrency(expected.monthlyProfit))).toBeInTheDocument();
  });

  it('updates the result when the package count input changes', () => {
    render(<RoiCalculatorWidget />);

    const input = screen.getByLabelText('Total number of participants') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '1000' } });

    expect(input.value).toBe('1000');

    const expected = calculateRoi({ ...DEFAULT_INPUTS, packageCount: 1000 });
    expect(screen.getByText(formatCurrency(expected.monthlyProfit))).toBeInTheDocument();
  });

  it('clamps the package count input to the 10000 maximum', () => {
    render(<RoiCalculatorWidget />);

    const input = screen.getByLabelText('Total number of participants') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '15000' } });

    expect(input.value).toBe('10000');
  });

  it('renders a single demo booking link in the result panel', () => {
    render(<RoiCalculatorWidget />);

    const demoLinks = screen.getAllByRole('link', { name: 'Book a 30-minute demo' });
    expect(demoLinks).toHaveLength(1);
    expect(demoLinks[0]).toHaveAttribute('href', '/contact');
  });
});
