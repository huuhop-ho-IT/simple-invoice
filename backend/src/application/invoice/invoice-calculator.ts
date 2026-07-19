export interface InvoiceCalculationInput {
  quantity: number;
  rate: number;
  taxPercent: number;
  discount: number;
  totalPaid?: number;
}

export interface InvoiceCalculationResult {
  invoiceSubTotal: number;
  totalTax: number;
  totalDiscount: number;
  totalAmount: number;
  balanceAmount: number;
}

export function calculateInvoiceTotals(input: InvoiceCalculationInput): InvoiceCalculationResult {
  const { quantity, rate, taxPercent, discount, totalPaid = 0 } = input;

  const invoiceSubTotal = parseFloat((quantity * rate).toFixed(2));
  const totalTax = parseFloat((invoiceSubTotal * (taxPercent / 100)).toFixed(2));
  const totalDiscount = parseFloat(discount.toFixed(2));
  const totalAmount = parseFloat((invoiceSubTotal + totalTax - totalDiscount).toFixed(2));
  const balanceAmount = parseFloat((totalAmount - totalPaid).toFixed(2));

  return { invoiceSubTotal, totalTax, totalDiscount, totalAmount, balanceAmount };
}
