import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString, Length, Matches } from "class-validator";
import { STRONG_PASSWORD_REGEX } from "@techstore/types";

export class RegisterDto {
  @ApiProperty({ example: "user@example.com", description: "Valid email address" })
  @IsEmail({}, { message: "Invalid email format" })
  @IsNotEmpty({ message: "Email is required" })
  email!: string;

  @ApiProperty({ example: "John Doe", description: "Full name" })
  @IsString()
  @Length(2, 80, { message: "Name must be between 2 and 80 characters" })
  @IsNotEmpty({ message: "Name is required" })
  name!: string;

  @ApiProperty({
    example: "Passw0rd123!#",
    description: "Strong password (12+ characters, upper, lower, number, special character)",
  })
  @IsString()
  @Matches(STRONG_PASSWORD_REGEX, {
    message:
      "Password must be at least 12 characters and include uppercase, lowercase, number, and special character",
  })
  password!: string;

  @ApiProperty({ required: false, description: "Cloudflare Turnstile CAPTCHA token" })
  @IsOptional()
  @IsString()
  turnstileToken?: string;
}
