export type InvoiceStatusDb = 'draft' | 'pending' | 'paid';
export type InvoiceStatusResolved = InvoiceStatusDb | 'overdue';

export interface InvoiceItemEntity {
  id: string;
  invoiceId: string;
  name: string;
  quantity: number;
  rate: number;
}

export interface InvoiceEntity {
  id: string;
  invoiceNumber: string;
  invoiceReference: string | null;
  invoiceDate: Date;
  dueDate: Date;
  currency: string;
  currencySymbol: string;
  description: string | null;
  status: InvoiceStatusDb;
  customerFullname: string;
  customerEmail: string;
  customerMobile: string | null;
  customerAddress: string | null;
  invoiceSubTotal: number;
  totalTax: number;
  totalDiscount: number;
  totalAmount: number;
  totalPaid: number;
  balanceAmount: number;
  createdAt: Date;
  createdBy: string;
  items: InvoiceItemEntity[];
}

export function resolveInvoiceStatus(invoice: Pick<InvoiceEntity, 'status' | 'dueDate'>): InvoiceStatusResolved {
  if (invoice.status !== 'paid' && new Date(invoice.dueDate) < new Date()) {
    return 'overdue';
  }
  return invoice.status;
}
