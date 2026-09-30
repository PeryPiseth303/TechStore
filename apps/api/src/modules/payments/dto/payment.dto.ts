import { IsString, IsUUID, IsOptional, IsNumber, Min } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateCheckoutSessionDto {
  @ApiProperty({ description: "ID of the order to checkout", example: "b2a9a7a1-8d2a-4f51-bdf0-4b2a67e10001" })
  @IsUUID()
  orderId: string;
}

export class RefundOrderDto {
  @ApiProperty({ description: "ID of the order to refund", example: "b2a9a7a1-8d2a-4f51-bdf0-4b2a67e10001" })
  @IsUUID()
  orderId: string;

  @ApiPropertyOptional({ description: "Optional refund amount in cents. If omitted, full order is refunded" })
  @IsOptional()
  @IsNumber()
  @Min(1)
  amount?: number;

  @ApiPropertyOptional({ description: "Reason for the refund", example: "Customer return within 30 days" })
  @IsOptional()
  @IsString()
  reason?: string;
}
