import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';
import {
  IInvoiceRepository,
  ListInvoicesQuery,
  ListInvoicesResult,
} from '../../domain/invoice/repositories/invoice.repository.interface';
import { InvoiceEntity } from '../../domain/invoice/entities/invoice.entity';

type InvoiceWithItems = Prisma.InvoiceGetPayload<{ include: { items: true } }>;

function mapToDomain(row: InvoiceWithItems): InvoiceEntity {
  return {
    id: row.id,
    invoiceNumber: row.invoiceNumber,
    invoiceReference: row.invoiceReference,
    invoiceDate: row.invoiceDate,
    dueDate: row.dueDate,
    currency: row.currency,
    currencySymbol: row.currencySymbol,
    description: row.description,
    status: row.status as 'draft' | 'pending' | 'paid',
    customerFullname: row.customerFullname,
    customerEmail: row.customerEmail,
    customerMobile: row.customerMobile,
    customerAddress: row.customerAddress,
    invoiceSubTotal: Number(row.invoiceSubTotal),
    totalTax: Number(row.totalTax),
    totalDiscount: Number(row.totalDiscount),
    totalAmount: Number(row.totalAmount),
    totalPaid: Number(row.totalPaid),
    balanceAmount: Number(row.balanceAmount),
    createdAt: row.createdAt,
    createdBy: row.createdBy,
    items: row.items.map((it) => ({
      id: it.id,
      invoiceId: it.invoiceId,
      name: it.name,
      quantity: it.quantity,
      rate: Number(it.rate),
    })),
  };
}

@Injectable()
export class InvoiceRepository implements IInvoiceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListInvoicesQuery): Promise<ListInvoicesResult> {
    const { page, pageSize, sortBy, ordering, status, keyword, fromDate, toDate } = query;
    const skip = (page - 1) * pageSize;

    const where: Prisma.InvoiceWhereInput = {};

    if (keyword) {
      where.OR = [
        { invoiceNumber: { contains: keyword, mode: 'insensitive' } },
        { customerFullname: { contains: keyword, mode: 'insensitive' } },
      ];
    }

    if (status) {
      if (status.toLowerCase() === 'overdue') {
        where.status = { not: 'paid' };
        where.dueDate = { lt: new Date() };
      } else {
        const normalized = status.toLowerCase();
        if (['draft', 'pending', 'paid'].includes(normalized)) {
          where.status = normalized as any;
          if (normalized !== 'paid') {
            where.dueDate = { gte: new Date() };
          }
        }
      }
    }

    // filter by invoice date example:
    // where.invoiceDate = {
    //   gte: new Date('2026-01-01'),
    //   lte: new Date('2026-01-31'),
    // }
    if (fromDate) {
      where.invoiceDate = { ...((where.invoiceDate as object) || {}), gte: new Date(fromDate) };
    }
    if (toDate) {
      where.invoiceDate = { ...((where.invoiceDate as object) || {}), lte: new Date(toDate) };
    }

    // filter by due date example:{ dueDate: 'asc' }
    const orderField = sortBy || 'createdAt';
    const orderDir = (ordering || 'DESC').toLowerCase() as 'asc' | 'desc';
    const orderBy: Prisma.InvoiceOrderByWithRelationInput = { [orderField]: orderDir };

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.invoice.findMany({ where, skip, take: pageSize, orderBy, include: { items: true } }),
      this.prisma.invoice.count({ where }),
    ]);

    return { data: rows.map(mapToDomain), paging: { page, pageSize, total } };
  }

  async findById(id: string): Promise<InvoiceEntity | null> {
    const row = await this.prisma.invoice.findUnique({ where: { id }, include: { items: true } });
    return row ? mapToDomain(row) : null;
  }

  async existsByInvoiceNumber(invoiceNumber: string): Promise<boolean> {
    const count = await this.prisma.invoice.count({ where: { invoiceNumber } });
    return count > 0;
  }

  async create(
    data: Omit<InvoiceEntity, 'id' | 'createdAt'> & { itemName: string; itemQuantity: number; itemRate: number },
  ): Promise<InvoiceEntity> {
    const { items: _items, itemName, itemQuantity, itemRate, ...invoiceData } = data;

    const row = await this.prisma.invoice.create({
      data: {
        ...invoiceData,
        items: { create: [{ name: itemName, quantity: itemQuantity, rate: itemRate }] },
      },
      include: { items: true },
    });

    return mapToDomain(row);
  }
}
