import { Injectable, Inject, BadRequestException, ConflictException } from '@nestjs/common';
import { IInvoiceRepository } from '../../../domain/invoice/repositories/invoice.repository.interface';
import { INVOICE_REPOSITORY } from '../../ports/repository.tokens';
import { calculateInvoiceTotals } from '../invoice-calculator';

export interface CreateInvoiceInput {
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
  createdBy: string;
}

@Injectable()
export class CreateInvoiceUseCase {
  constructor(
    @Inject(INVOICE_REPOSITORY) private readonly invoiceRepository: IInvoiceRepository,
  ) {}

  async execute(input: CreateInvoiceInput) {
    const invoiceDate = new Date(input.invoiceDate);
    const dueDate = new Date(input.dueDate);

    if (dueDate < invoiceDate) {
      throw new BadRequestException(['dueDate must be on or after invoiceDate']);
    }

    const alreadyExists = await this.invoiceRepository.existsByInvoiceNumber(input.invoiceNumber);
    if (alreadyExists) {
      throw new ConflictException(`Invoice number '${input.invoiceNumber}' already exists`);
    }

    const totals = calculateInvoiceTotals({
      quantity: input.itemQuantity,
      rate: input.itemRate,
      taxPercent: input.taxPercent,
      discount: input.discount,
    });

    return this.invoiceRepository.create({
      invoiceNumber: input.invoiceNumber,
      invoiceReference: input.invoiceReference || null,
      invoiceDate,
      dueDate,
      currency: input.currency,
      currencySymbol: input.currencySymbol,
      description: input.description || null,
      status: 'draft',
      customerFullname: input.customerFullname,
      customerEmail: input.customerEmail,
      customerMobile: input.customerMobile || null,
      customerAddress: input.customerAddress || null,
      ...totals,
      totalPaid: 0,
      createdBy: input.createdBy,
      items: [],
      itemName: input.itemName,
      itemQuantity: input.itemQuantity,
      itemRate: input.itemRate,
    });
  }
}
