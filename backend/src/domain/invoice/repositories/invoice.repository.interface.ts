import { InvoiceEntity } from '../entities/invoice.entity';

export interface ListInvoicesQuery {
  page: number;
  pageSize: number;
  sortBy?: 'invoiceDate' | 'dueDate' | 'totalAmount';
  ordering?: 'ASC' | 'DESC';
  status?: string;
  keyword?: string;
  fromDate?: string;
  toDate?: string;
}

export interface ListInvoicesResult {
  data: InvoiceEntity[];
  paging: { page: number; pageSize: number; total: number };
}

export interface IInvoiceRepository {
  list(query: ListInvoicesQuery): Promise<ListInvoicesResult>;
  findById(id: string): Promise<InvoiceEntity | null>;
  existsByInvoiceNumber(invoiceNumber: string): Promise<boolean>;
  create(invoice: Omit<InvoiceEntity, 'id' | 'createdAt'> & { itemName: string; itemQuantity: number; itemRate: number }): Promise<InvoiceEntity>;
}
