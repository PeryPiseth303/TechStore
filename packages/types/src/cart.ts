import { z } from "zod";

export interface CartItem {
  id: string;
  variantId: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  variantName: string;
  price: number; // in cents
  quantity: number;
  imageUrl?: string | null;
  stock: number;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  couponCode?: string | null;
  total: number;
}

export const AddToCartSchema = z.object({
  variantId: z.string().uuid("Invalid variant ID"),
  quantity: z.number().int().min(1, "Quantity must be at least 1").max(99),
});

export type AddToCartDto = z.infer<typeof AddToCartSchema>;

export const UpdateCartItemSchema = z.object({
  quantity: z.number().int().min(0, "Quantity must be positive").max(99),
});

export type UpdateCartItemDto = z.infer<typeof UpdateCartItemSchema>;
