import { Module } from '@nestjs/common';
import { ListInvoicesUseCase, GetInvoiceUseCase } from '../application/invoice/use-cases/get-invoices.use-case';
import { CreateInvoiceUseCase } from '../application/invoice/use-cases/create-invoice.use-case';
import { InvoicesController } from '../presentation/http/invoices.controller';
import { InvoiceRepository } from '../infrastructure/prisma/invoice.repository';
import { INVOICE_REPOSITORY } from '../application/ports/repository.tokens';

@Module({
  controllers: [InvoicesController],
  providers: [
    ListInvoicesUseCase,
    GetInvoiceUseCase,
    CreateInvoiceUseCase,
    { provide: INVOICE_REPOSITORY, useClass: InvoiceRepository },
  ],
})
export class InvoicesModule {}
