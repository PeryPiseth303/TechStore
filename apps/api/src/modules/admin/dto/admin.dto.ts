import {
  IsString,
  IsOptional,
  IsNumber,
  Min,
  Max,
  IsDateString,
  IsBoolean,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class CreateCouponDto {
  @ApiProperty({ example: "SUMMER20" })
  @IsString()
  code: string;

  @ApiPropertyOptional({ example: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  discountPercent?: number;

  @ApiPropertyOptional({ example: 2000, description: "Fixed discount in USD cents" })
  @IsOptional()
  @IsNumber()
  @Min(1)
  discountAmount?: number;

  @ApiPropertyOptional({ example: 5000, description: "Min spend in USD cents" })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minSpend?: number;

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxUses?: number;

  @ApiProperty({ example: "2026-12-31T23:59:59Z" })
  @IsDateString()
  validUntil: string;
}

export class ToggleCouponDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isActive: boolean;
}
