import { z } from "zod";
import { User, UserRole } from "./user";

// Strong password regex: 12+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special character
export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&^#()_+=\-[\]{}|;:,.<>])[A-Za-z\d@$!%*?&^#()_+=\-[\]{}|;:,.<>]{12,}$/;

export const RegisterSchema = z.object({
  email: z.string().email("Invalid email address").max(255),
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  password: z
    .string()
    .min(12, "Password must be at least 12 characters")
    .regex(
      STRONG_PASSWORD_REGEX,
      "Password must contain uppercase, lowercase, number, and special character",
    ),
  turnstileToken: z.string().optional(),
});

export type RegisterDto = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
  twoFactorCode: z.string().length(6, "2FA code must be exactly 6 digits").optional(),
  turnstileToken: z.string().optional(),
});

export type LoginDto = z.infer<typeof LoginSchema>;

export const TwoFactorVerifySchema = z.object({
  code: z.string().length(6, "Verification code must be 6 digits"),
  secret: z.string().optional(), // only required during initial setup
});

export type TwoFactorVerifyDto = z.infer<typeof TwoFactorVerifySchema>;

export interface TokenPayload {
  sub: string; // User ID
  email: string;
  role: UserRole;
  tokenFamily?: string;
  iat?: number;
  exp?: number;
}

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  user: User;
  requiresTwoFactor?: boolean;
  tokens?: AuthTokens;
}
