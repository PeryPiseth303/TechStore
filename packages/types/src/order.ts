import { z } from "zod";

export enum OrderStatus {
  PENDING = "PENDING",
  PAID = "PAID",
  PACKED = "PACKED",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  REFUNDED = "REFUNDED",
  CANCELLED = "CANCELLED",
}

export enum PaymentStatus {
  UNPAID = "UNPAID",
  PROCESSING = "PROCESSING",
  SUCCEEDED = "SUCCEEDED",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

export interface ShippingAddress {
  fullName: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
}

export const ShippingAddressSchema = z.object({
  fullName: z.string().min(2, "Full name is required").max(100),
  line1: z.string().min(3, "Address line 1 is required").max(150),
  line2: z.string().max(150).optional().nullable(),
  city: z.string().min(2, "City is required").max(100),
  state: z.string().min(2, "State/Province is required").max(100),
  postalCode: z.string().min(2, "Postal code is required").max(20),
  country: z.string().length(2, "ISO 2-letter country code required"),
  phone: z.string().min(7, "Valid phone number required").max(20),
});

export interface OrderItem {
  id: string;
  orderId: string;
  variantId: string;
  productTitle: string;
  variantName: string;
  price: number;
  quantity: number;
  imageUrl?: string | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string | null;
  guestEmail?: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  currency: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  trackingNumber?: string | null;
  carrier?: string | null;
  stripePaymentIntentId?: string | null;
  internalNotes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}
