import { resolveInvoiceStatus } from './invoice.entity';

describe('resolveInvoiceStatus', () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  it('returns overdue when status is pending and dueDate is in the past', () => {
    expect(resolveInvoiceStatus({ status: 'pending', dueDate: yesterday })).toBe('overdue');
  });

  it('returns overdue when status is draft and dueDate is in the past', () => {
    expect(resolveInvoiceStatus({ status: 'draft', dueDate: yesterday })).toBe('overdue');
  });

  it('returns paid when status is paid regardless of dueDate', () => {
    expect(resolveInvoiceStatus({ status: 'paid', dueDate: yesterday })).toBe('paid');
  });

  it('returns pending when status is pending and dueDate is in the future', () => {
    expect(resolveInvoiceStatus({ status: 'pending', dueDate: tomorrow })).toBe('pending');
  });

  it('returns draft when status is draft and dueDate is in the future', () => {
    expect(resolveInvoiceStatus({ status: 'draft', dueDate: tomorrow })).toBe('draft');
  });
});
