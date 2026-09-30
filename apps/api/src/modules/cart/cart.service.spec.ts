import { describe, it, expect, vi, beforeEach } from "vitest";
import { CartService } from "./cart.service";
import { NotFoundException, BadRequestException } from "@nestjs/common";

describe("CartService - Pricing Calculations & Coupon Security", () => {
  let cartService: CartService;
  let mockPrisma: any;

  beforeEach(() => {
    mockPrisma = {
      cart: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      cartItem: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        delete: vi.fn(),
      },
      productVariant: {
        findUnique: vi.fn(),
      },
      coupon: {
        findUnique: vi.fn(),
      },
    };

    cartService = new CartService(mockPrisma as any);
  });

  describe("Server-Side Price & Discount Computations", () => {
    it("should compute subtotal accurately in cents without floating-point drift", async () => {
      // 2 units of Phone @ $1,199.99 (119999 cents) + 1 unit of Headphones @ $549.00 (54900 cents)
      const mockCart = {
        id: "cart-123",
        couponCode: null,
        items: [
          {
            id: "ci-1",
            variantId: "v-phone",
            quantity: 2,
            variant: {
              price: 119999,
              stock: 10,
              name: "Natural Titanium 256GB",
              images: ["/phone.png"],
              product: { id: "p-1", title: "Flagship Phone", slug: "flagship-phone" },
            },
          },
          {
            id: "ci-2",
            variantId: "v-headphones",
            quantity: 1,
            variant: {
              price: 54900,
              stock: 5,
              name: "Space Black",
              images: ["/headphones.png"],
              product: { id: "p-2", title: "Wireless Max", slug: "wireless-max" },
            },
          },
        ],
      };

      mockPrisma.cart.findUnique.mockResolvedValue(mockCart);

      const result = await cartService.getCart("user-1");

      const expectedSubtotal = 119999 * 2 + 54900 * 1; // 239998 + 54900 = 294898 cents ($2,948.98)
      expect(result.subtotal).toBe(expectedSubtotal);
      expect(result.discount).toBe(0);
      expect(result.total).toBe(expectedSubtotal);
      expect(result.itemCount).toBe(3);
    });

    it("should apply percentage coupon discounts correctly", async () => {
      const subtotal = 100000; // $1,000.00 in cents
      const mockCart = {
        id: "cart-456",
        couponCode: "SAVE15",
        items: [
          {
            id: "ci-1",
            variantId: "v-laptop",
            quantity: 1,
            variant: {
              price: subtotal,
              stock: 10,
              name: "Silver 16GB",
              images: [],
              product: { id: "p-3", title: "Pro Laptop", slug: "pro-laptop" },
            },
          },
        ],
      };

      mockPrisma.cart.findUnique.mockResolvedValue(mockCart);
      mockPrisma.coupon.findUnique.mockResolvedValue({
        id: "coupon-1",
        code: "SAVE15",
        isActive: true,
        discountPercent: 15, // 15% off
        discountAmount: null,
        minSpend: 50000, // $500.00 min spend
        maxUses: 500,
        usedCount: 12,
        validFrom: new Date(Date.now() - 86400000),
        validUntil: new Date(Date.now() + 86400000),
      });

      const result = await cartService.getCart("user-1");

      expect(result.subtotal).toBe(100000);
      expect(result.discount).toBe(15000); // 15% of $1,000 = $150.00
      expect(result.total).toBe(85000); // $850.00
      expect(result.couponCode).toBe("SAVE15");
    });

    it("should reject and clear coupon if subtotal is below minimum spend", async () => {
      const subtotal = 3000; // $30.00
      const mockCart = {
        id: "cart-789",
        couponCode: "MINSPEND100",
        items: [
          {
            id: "ci-1",
            variantId: "v-case",
            quantity: 1,
            variant: {
              price: subtotal,
              stock: 10,
              name: "Clear Case",
              images: [],
              product: { id: "p-4", title: "Silicone Case", slug: "case" },
            },
          },
        ],
      };

      mockPrisma.cart.findUnique.mockResolvedValue(mockCart);
      mockPrisma.cart.update.mockResolvedValue({});
      mockPrisma.coupon.findUnique.mockResolvedValue({
        id: "coupon-2",
        code: "MINSPEND100",
        isActive: true,
        discountAmount: 2000,
        minSpend: 10000, // Requires $100.00 minimum spend!
        maxUses: 100,
        usedCount: 5,
        validFrom: new Date(Date.now() - 86400000),
        validUntil: new Date(Date.now() + 86400000),
      });

      const result = await cartService.getCart("user-1");

      // Below threshold: discount should be 0 and coupon stripped
      expect(result.discount).toBe(0);
      expect(result.total).toBe(subtotal);
      expect(result.couponCode).toBeNull();
      expect(mockPrisma.cart.update).toHaveBeenCalledWith({
        where: { id: "cart-789" },
        data: { couponCode: null },
      });
    });

    it("should reject expired coupons", async () => {
      const mockCart = {
        id: "cart-expired",
        couponCode: "EXPIREDCOUPON",
        items: [
          {
            id: "ci-1",
            variantId: "v-watch",
            quantity: 1,
            variant: {
              price: 39900,
              stock: 10,
              name: "Graphite",
              images: [],
              product: { id: "p-5", title: "Smart Watch", slug: "smart-watch" },
            },
          },
        ],
      };

      mockPrisma.cart.findUnique.mockResolvedValue(mockCart);
      mockPrisma.cart.update.mockResolvedValue({});
      mockPrisma.coupon.findUnique.mockResolvedValue({
        id: "coupon-3",
        code: "EXPIREDCOUPON",
        isActive: true,
        discountPercent: 20,
        minSpend: 0,
        maxUses: 100,
        usedCount: 1,
        validFrom: new Date(Date.now() - 864000000),
        validUntil: new Date(Date.now() - 86400000), // Expired yesterday!
      });

      const result = await cartService.getCart("user-1");

      expect(result.discount).toBe(0);
      expect(result.couponCode).toBeNull();
    });
  });

  describe("Inventory Verification on Add to Cart", () => {
    it("should throw NotFoundException if variant does not exist", async () => {
      mockPrisma.productVariant.findUnique.mockResolvedValue(null);

      await expect(
        cartService.addItem({ variantId: "non-existent", quantity: 1 }, "user-1"),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw BadRequestException if requested quantity exceeds current stock", async () => {
      mockPrisma.productVariant.findUnique.mockResolvedValue({
        id: "v-limited",
        stock: 2, // Only 2 units left
      });
      mockPrisma.cart.findUnique.mockResolvedValue({ id: "cart-mock-1" });
      mockPrisma.cartItem.findUnique.mockResolvedValue(null);

      await expect(
        cartService.addItem({ variantId: "v-limited", quantity: 5 }, "user-1"),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
