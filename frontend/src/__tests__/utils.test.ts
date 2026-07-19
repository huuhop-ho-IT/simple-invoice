import { getStatusColor, formatCurrency, formatDate } from '../lib/utils';

// Maps invoice status to Ant Design Tag color
describe('getStatusColor', () => {
  it('returns "default" for draft', () => {
    expect(getStatusColor('draft')).toBe('default');
  });

  it('returns "processing" for pending', () => {
    expect(getStatusColor('pending')).toBe('processing');
  });

  it('returns "success" for paid', () => {
    expect(getStatusColor('paid')).toBe('success');
  });

  it('returns "error" for overdue', () => {
    expect(getStatusColor('overdue')).toBe('error');
  });
});

// Money display on list/detail screens
describe('formatCurrency', () => {
  it('formats amount with currency symbol', () => {
    expect(formatCurrency(2180, 'AU$')).toBe('AU$2,180.00');
  });

  it('formats zero correctly', () => {
    expect(formatCurrency(0, '$')).toBe('$0.00');
  });

  it('formats large amounts with thousand separators', () => {
    expect(formatCurrency(1000000, '£')).toBe('£1,000,000.00');
  });
});

// Date labels — empty input should not crash the UI
describe('formatDate', () => {
  it('returns "-" for empty string', () => {
    expect(formatDate('')).toBe('-');
  });

  it('formats a valid date string', () => {
    const result = formatDate('2026-06-03');
    expect(result).toMatch(/\w+ \d{4}/);
  });
});
