import { z } from "zod";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  description?: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  parentId?: string | null;
  children?: Category[];
}

export interface ProductSpecification {
  group: string; // e.g. "Performance", "Display", "Battery"
  name: string;  // e.g. "Processor", "Resolution"
  value: string; // e.g. "Apple M3 Pro", "3024 x 1964"
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  name: string; // e.g. "Space Black / 18GB / 512GB"
  price: number; // in cents USD (e.g. 199900 for $1,999.00)
  compareAtPrice?: number | null;
  stock: number;
  color?: string | null;
  storage?: string | null;
  ram?: string | null;
  images: string[];
}

export interface ProductReview {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userAvatar?: string | null;
  rating: number; // 1 to 5
  title?: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: Date;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  description: string;
  brand: Brand;
  category: Category;
  basePrice: number; // Lowest variant price in cents
  isFeatured: boolean;
  isPublished: boolean;
  rating: number;
  reviewCount: number;
  tags: string[];
  specifications: ProductSpecification[];
  variants: ProductVariant[];
  model3dUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export enum ProductSortOption {
  NEWEST = "newest",
  PRICE_ASC = "price_asc",
  PRICE_DESC = "price_desc",
  RATING_DESC = "rating_desc",
  POPULAR = "popular",
}

export const ProductFilterSchema = z.object({
  brandSlug: z.string().optional(),
  categorySlug: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  ram: z.array(z.string()).optional(),
  storage: z.array(z.string()).optional(),
  color: z.array(z.string()).optional(),
  minRating: z.coerce.number().min(1).max(5).optional(),
  search: z.string().max(100).optional(),
  sort: z.nativeEnum(ProductSortOption).default(ProductSortOption.NEWEST),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type ProductFilterQuery = z.infer<typeof ProductFilterSchema>;
