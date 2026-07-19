export type InvoiceStatus = 'draft' | 'pending' | 'paid' | 'overdue';

export interface InvoiceItem {
  id: string;
  invoiceId: string;
  name: string;
  quantity: number;
  rate: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceReference: string | null;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  currencySymbol: string;
  description: string | null;
  status: InvoiceStatus;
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
  createdAt: string;
  createdBy: string;
  items: InvoiceItem[];
}

export interface PagingInfo {
  page: number;
  pageSize: number;
  total: number;
}

export interface InvoiceListResponse {
  data: Invoice[];
  paging: PagingInfo;
}

export interface LoginResponse {
  accessToken: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullname: string;
  createdAt: string;
}

export interface CreateInvoicePayload {
  invoiceNumber: string;
  invoiceReference?: string;
  invoiceDate: string;
  dueDate: string;
  currency: string;
  currencySymbol: string;
  description?: string;
  customerFullname: string;
  customerEmail: string;
  customerMobile?: string;
  customerAddress?: string;
  itemName: string;
  itemQuantity: number;
  itemRate: number;
  taxPercent: number;
  discount: number;
}

export interface ListInvoicesParams {
  page?: number;
  pageSize?: number;
  sortBy?: 'invoiceDate' | 'dueDate' | 'totalAmount';
  ordering?: 'ASC' | 'DESC';
  status?: string;
  keyword?: string;
  fromDate?: string;
  toDate?: string;
}
