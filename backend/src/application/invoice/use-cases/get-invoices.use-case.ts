import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { IInvoiceRepository, ListInvoicesQuery } from '../../../domain/invoice/repositories/invoice.repository.interface';
import { resolveInvoiceStatus } from '../../../domain/invoice/entities/invoice.entity';
import { INVOICE_REPOSITORY } from '../../ports/repository.tokens';

@Injectable()
export class ListInvoicesUseCase {
  constructor(
    @Inject(INVOICE_REPOSITORY) private readonly invoiceRepository: IInvoiceRepository,
  ) {}

  async execute(query: ListInvoicesQuery) {
    // When filtering by 'overdue', we translate to DB query (status != paid, dueDate < today)
    // and then apply the overdue label at the response level
    const result = await this.invoiceRepository.list(query);

    return {
      data: result.data.map((invoice) => ({
        ...invoice,
        status: resolveInvoiceStatus(invoice),
      })),
      paging: result.paging,
    };
  }
}

@Injectable()
export class GetInvoiceUseCase {
  constructor(
    @Inject(INVOICE_REPOSITORY) private readonly invoiceRepository: IInvoiceRepository,
  ) {}

  async execute(id: string) {
    const invoice = await this.invoiceRepository.findById(id);
    if (!invoice) {
      throw new NotFoundException('Invoice not found');
    }
    return {
      ...invoice,
      status: resolveInvoiceStatus(invoice),
    };
  }
}
