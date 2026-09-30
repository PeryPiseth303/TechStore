import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString, Length } from "class-validator";

export class TwoFactorVerifyDto {
  @ApiProperty({ example: "123456", description: "6-digit TOTP verification code" })
  @IsString()
  @Length(6, 6, { message: "Code must be exactly 6 digits" })
  @IsNotEmpty()
  code!: string;

  @ApiProperty({
    required: false,
    description: "Temporary setup secret passed during initial activation",
  })
  @IsOptional()
  @IsString()
  secret?: string;
}

export class TwoFactorDisableDto {
  @ApiProperty({ example: "123456", description: "6-digit TOTP verification code" })
  @IsString()
  @Length(6, 6, { message: "Code must be exactly 6 digits" })
  @IsNotEmpty()
  code!: string;
}
