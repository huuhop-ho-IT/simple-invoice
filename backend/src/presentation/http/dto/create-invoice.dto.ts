import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Min,
  IsInt,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';

export class CreateInvoiceDto {
  @ApiProperty({ example: 'IV-2026-001' })
  @IsString()
  @IsNotEmpty()
  invoiceNumber: string;

  @ApiPropertyOptional({ example: '#REF-001' })
  @IsOptional()
  @IsString()
  invoiceReference?: string;

  @ApiProperty({ example: '2026-06-01', description: 'YYYY-MM-DD' })
  @IsString()
  @IsNotEmpty()
  invoiceDate: string;

  @ApiProperty({ example: '2026-07-01', description: 'YYYY-MM-DD, must be on or after invoiceDate' })
  @IsString()
  @IsNotEmpty()
  dueDate: string;

  @ApiProperty({ example: 'AUD' })
  @IsString()
  @IsNotEmpty()
  currency: string;

  @ApiProperty({ example: 'AU$' })
  @IsString()
  @IsNotEmpty()
  currencySymbol: string;

  @ApiPropertyOptional({ example: 'Web development services' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  customerFullname: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail({}, { message: 'customerEmail must be a valid email address' })
  @IsNotEmpty()
  customerEmail: string;

  @ApiPropertyOptional({ example: '0412345678' })
  @IsOptional()
  @IsString()
  customerMobile?: string;

  @ApiPropertyOptional({ example: '123 Main St, Sydney' })
  @IsOptional()
  @IsString()
  customerAddress?: string;

  @ApiProperty({ example: 'Website Development' })
  @IsString()
  @IsNotEmpty()
  itemName: string;

  @ApiProperty({ example: 2, description: 'Positive integer' })
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  itemQuantity: number;

  @ApiProperty({ example: 1000, description: 'Positive number' })
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  itemRate: number;

  @ApiPropertyOptional({ example: 10, description: 'Tax percentage, defaults to 10' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  taxPercent?: number = 10;

  @ApiPropertyOptional({ example: 0, description: 'Discount amount, defaults to 0' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discount?: number = 0;
}
