import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length } from "class-validator";

export class LoginDto {
  @ApiProperty({ example: "superadmin@techstore.com", description: "Account email address" })
  @IsEmail({}, { message: "Invalid email format" })
  @IsNotEmpty({ message: "Email is required" })
  email!: string;

  @ApiProperty({ example: "SuperSecureAdmin123!#", description: "Account password" })
  @IsString()
  @IsNotEmpty({ message: "Password is required" })
  password!: string;

  @ApiProperty({
    example: "123456",
    required: false,
    description: "6-digit TOTP 2FA code (mandatory for administrators)",
  })
  @IsOptional()
  @IsString()
  @Length(6, 6, { message: "2FA code must be exactly 6 digits" })
  twoFactorCode?: string;

  @ApiProperty({ required: false, description: "Cloudflare Turnstile token" })
  @IsOptional()
  @IsString()
  turnstileToken?: string;
}
