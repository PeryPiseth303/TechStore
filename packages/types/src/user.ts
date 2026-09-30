import { z } from "zod";

export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  MANAGER = "MANAGER",
  SUPPORT = "SUPPORT",
  CONTENT_EDITOR = "CONTENT_EDITOR",
  CUSTOMER = "CUSTOMER",
}

export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  isEmailVerified: boolean;
  twoFactorEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile extends User {
  phone?: string | null;
  avatarUrl?: string | null;
}

export const UpdateProfileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(60).optional(),
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone format").optional().nullable(),
  avatarUrl: z.string().url("Invalid avatar URL").optional().nullable(),
});

export type UpdateProfileDto = z.infer<typeof UpdateProfileSchema>;
