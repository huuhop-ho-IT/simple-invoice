import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ListInvoicesUseCase, GetInvoiceUseCase } from '../../application/invoice/use-cases/get-invoices.use-case';
import { CreateInvoiceUseCase } from '../../application/invoice/use-cases/create-invoice.use-case';
import { ListInvoicesDto } from './dto/list-invoices.dto';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('invoices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('invoices')
export class InvoicesController {
  constructor(
    private readonly listInvoicesUseCase: ListInvoicesUseCase,
    private readonly getInvoiceUseCase: GetInvoiceUseCase,
    private readonly createInvoiceUseCase: CreateInvoiceUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List invoices with search, filter, sort, and pagination' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Returns paginated invoice list' })
  async list(@Query() query: ListInvoicesDto) {
    return this.listInvoicesUseCase.execute({
      page: query.page || 1,
      pageSize: query.pageSize || 10,
      sortBy: query.sortBy,
      ordering: query.ordering,
      status: query.status,
      keyword: query.keyword,
      fromDate: query.fromDate,
      toDate: query.toDate,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice detail by ID' })
  @ApiParam({ name: 'id', description: 'Invoice UUID' })
  @ApiResponse({ status: HttpStatus.OK, description: 'Returns invoice detail' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Invoice not found' })
  async getById(@Param('id') id: string) {
    return this.getInvoiceUseCase.execute(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new invoice (status defaults to draft)' })
  @ApiResponse({ status: HttpStatus.CREATED, description: 'Invoice created successfully' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Validation error' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Invoice number already exists' })
  async create(@Body() dto: CreateInvoiceDto, @CurrentUser() user: { id: string }) {
    return this.createInvoiceUseCase.execute({
      ...dto,
      taxPercent: dto.taxPercent ?? 10,
      discount: dto.discount ?? 0,
      createdBy: user.id,
    });
  }
}
