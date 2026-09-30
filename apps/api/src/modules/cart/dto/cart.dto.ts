import { IsString, IsNumber, Min, Max, IsUUID } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class AddToCartDto {
  @ApiProperty({ example: "c2a9a7a1-8d2a-4f51-bdf0-4b2a67e10001" })
  @IsUUID()
  variantId: string;

  @ApiProperty({ example: 1, minimum: 1, maximum: 99 })
  @IsNumber()
  @Min(1)
  @Max(99)
  quantity: number;
}

export class UpdateCartItemDto {
  @ApiProperty({ example: 2, minimum: 0, maximum: 99 })
  @IsNumber()
  @Min(0)
  @Max(99)
  quantity: number;
}

export class ApplyCouponDto {
  @ApiProperty({ example: "TECH10" })
  @IsString()
  code: string;
}

export class MergeCartDto {
  @ApiProperty({ example: "guest-session-uuid-12345" })
  @IsString()
  guestSessionId: string;
}
