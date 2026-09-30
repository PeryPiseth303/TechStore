import {
  IsString,
  IsOptional,
  IsEmail,
  IsEnum,
  IsNumber,
  Min,
  Max,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { OrderStatus, PaymentStatus } from "@prisma/client";

export class ShippingAddressDto {
  @ApiProperty({ example: "John Doe" })
  @IsString()
  fullName: string;

  @ApiProperty({ example: "123 Tech Boulevard" })
  @IsString()
  line1: string;

  @ApiPropertyOptional({ example: "Suite 400" })
  @IsOptional()
  @IsString()
  line2?: string;

  @ApiProperty({ example: "San Francisco" })
  @IsString()
  city: string;

  @ApiProperty({ example: "CA" })
  @IsString()
  state: string;

  @ApiProperty({ example: "94107" })
  @IsString()
  postalCode: string;

  @ApiProperty({ example: "US" })
  @IsString()
  country: string;

  @ApiProperty({ example: "+14155552671" })
  @IsString()
  phone: string;
}

export class CreateOrderDto {
  @ApiPropertyOptional({ example: "customer@example.com" })
  @IsOptional()
  @IsEmail()
  guestEmail?: string;

  @ApiProperty({ type: ShippingAddressDto })
  @ValidateNested()
  @Type(() => ShippingAddressDto)
  shippingAddress: ShippingAddressDto;
}

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus })
  @IsEnum(OrderStatus)
  status: OrderStatus;

  @ApiPropertyOptional({ example: "1Z9999999999999999" })
  @IsOptional()
  @IsString()
  trackingNumber?: string;

  @ApiPropertyOptional({ example: "UPS Ground" })
  @IsOptional()
  @IsString()
  carrier?: string;

  @ApiPropertyOptional({ example: "Customer requested delivery after 5 PM" })
  @IsOptional()
  @IsString()
  internalNotes?: string;
}

export class OrderFilterDto {
  @ApiPropertyOptional({ enum: OrderStatus })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @ApiPropertyOptional({ description: "Search by order number or email" })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(100)
  limit: number = 20;
}

export class TrackOrderDto {
  @ApiProperty({ example: "ORD-2026-9042" })
  @IsString()
  orderNumber: string;

  @ApiProperty({ example: "customer@example.com" })
  @IsEmail()
  email: string;
}
