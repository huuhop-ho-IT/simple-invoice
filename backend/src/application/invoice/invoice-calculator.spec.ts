import { calculateInvoiceTotals } from './invoice-calculator';

describe('calculateInvoiceTotals', () => {
  it('calculates subtotal as quantity × rate', () => {
    const result = calculateInvoiceTotals({ quantity: 2, rate: 1000, taxPercent: 10, discount: 0 });
    expect(result.invoiceSubTotal).toBe(2000);
  });

  it('applies tax percentage correctly', () => {
    const result = calculateInvoiceTotals({ quantity: 2, rate: 1000, taxPercent: 10, discount: 0 });
    expect(result.totalTax).toBe(200);
  });

  it('deducts discount from total amount', () => {
    const result = calculateInvoiceTotals({ quantity: 2, rate: 1000, taxPercent: 10, discount: 20 });
    expect(result.totalDiscount).toBe(20);
    expect(result.totalAmount).toBe(2180);
  });

  it('calculates balance as totalAmount minus totalPaid', () => {
    const result = calculateInvoiceTotals({ quantity: 2, rate: 1000, taxPercent: 10, discount: 20, totalPaid: 1451.34 });
    expect(result.balanceAmount).toBeCloseTo(728.66, 2);
  });

  it('handles zero tax and zero discount', () => {
    const result = calculateInvoiceTotals({ quantity: 5, rate: 100, taxPercent: 0, discount: 0 });
    expect(result.invoiceSubTotal).toBe(500);
    expect(result.totalTax).toBe(0);
    expect(result.totalAmount).toBe(500);
  });

  it('balance is totalAmount when nothing is paid', () => {
    const result = calculateInvoiceTotals({ quantity: 1, rate: 300, taxPercent: 10, discount: 0, totalPaid: 0 });
    expect(result.balanceAmount).toBe(result.totalAmount);
  });
});
