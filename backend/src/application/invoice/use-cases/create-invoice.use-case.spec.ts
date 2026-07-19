import { BadRequestException, ConflictException } from '@nestjs/common';
import { CreateInvoiceUseCase } from './create-invoice.use-case';
import { IInvoiceRepository } from '../../../domain/invoice/repositories/invoice.repository.interface';

const mockRepository: jest.Mocked<IInvoiceRepository> = {
  list: jest.fn(),
  findById: jest.fn(),
  existsByInvoiceNumber: jest.fn(),
  create: jest.fn(),
};

describe('CreateInvoiceUseCase', () => {
  let useCase: CreateInvoiceUseCase;

  const baseInput = {
    invoiceNumber: 'IV-001',
    invoiceDate: '2026-06-01',
    dueDate: '2026-07-01',
    currency: 'AUD',
    currencySymbol: 'AU$',
    customerFullname: 'John Doe',
    customerEmail: 'john@example.com',
    itemName: 'Consulting',
    itemQuantity: 2,
    itemRate: 500,
    taxPercent: 10,
    discount: 0,
    createdBy: 'user-id-123',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    useCase = new CreateInvoiceUseCase(mockRepository);
  });

  it('throws BadRequestException when dueDate is before invoiceDate', async () => {
    await expect(
      useCase.execute({ ...baseInput, invoiceDate: '2026-07-01', dueDate: '2026-06-01' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('throws ConflictException when invoice number already exists', async () => {
    mockRepository.existsByInvoiceNumber.mockResolvedValue(true);
    await expect(useCase.execute(baseInput)).rejects.toThrow(ConflictException);
  });

  it('creates invoice with calculated totals when input is valid', async () => {
    mockRepository.existsByInvoiceNumber.mockResolvedValue(false);
    mockRepository.create.mockResolvedValue({} as any);

    await useCase.execute(baseInput);

    expect(mockRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        invoiceSubTotal: 1000,
        totalTax: 100,
        totalAmount: 1100,
        status: 'draft',
      }),
    );
  });

  it('always creates new invoices with draft status', async () => {
    mockRepository.existsByInvoiceNumber.mockResolvedValue(false);
    mockRepository.create.mockResolvedValue({} as any);
    await useCase.execute(baseInput);
    expect(mockRepository.create).toHaveBeenCalledWith(expect.objectContaining({ status: 'draft' }));
  });
});
