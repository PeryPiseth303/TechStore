import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { AddToCartDto } from "./dto/cart.dto";

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Helper to resolve or create a Cart instance
   */
  async getOrCreateCart(userId?: string, sessionId?: string) {
    if (!userId && !sessionId) {
      throw new BadRequestException("Either userId or sessionId is required");
    }

    if (userId) {
      let cart = await this.prisma.cart.findUnique({
        where: { userId },
      });
      if (!cart) {
        cart = await this.prisma.cart.create({
          data: { userId },
        });
      }
      return cart;
    }

    let cart = await this.prisma.cart.findUnique({
      where: { sessionId: sessionId! },
    });
    if (!cart) {
      cart = await this.prisma.cart.create({
        data: { sessionId: sessionId! },
      });
    }
    return cart;
  }

  /**
   * Get calculated cart with verified prices and applied discount
   */
  async getCart(userId?: string, sessionId?: string) {
    const cartRecord = await this.getOrCreateCart(userId, sessionId);

    const cart = await this.prisma.cart.findUnique({
      where: { id: cartRecord.id },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  select: {
                    id: true,
                    title: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!cart) {
      return {
        id: cartRecord.id,
        items: [],
        subtotal: 0,
        discount: 0,
        couponCode: null,
        total: 0,
        itemCount: 0,
      };
    }

    // Server-side recalculation using DB source of truth
    let subtotal = 0;
    const formattedItems = cart.items.map((item) => {
      const lineTotal = item.variant.price * item.quantity;
      subtotal += lineTotal;

      return {
        id: item.id,
        variantId: item.variantId,
        productId: item.variant.product.id,
        productTitle: item.variant.product.title,
        productSlug: item.variant.product.slug,
        variantName: item.variant.name,
        price: item.variant.price,
        quantity: item.quantity,
        imageUrl: item.variant.images[0] || null,
        stock: item.variant.stock,
        isStockAvailable: item.variant.stock >= item.quantity,
      };
    });

    let discount = 0;
    let couponValid = false;

    if (cart.couponCode) {
      const now = new Date();
      const coupon = await this.prisma.coupon.findUnique({
        where: { code: cart.couponCode },
      });

      if (
        coupon &&
        coupon.isActive &&
        now >= coupon.validFrom &&
        now <= coupon.validUntil &&
        coupon.usedCount < coupon.maxUses &&
        subtotal >= coupon.minSpend
      ) {
        couponValid = true;
        if (coupon.discountPercent) {
          discount = Math.round((subtotal * coupon.discountPercent) / 100);
        } else if (coupon.discountAmount) {
          discount = Math.min(subtotal, coupon.discountAmount);
        }
      } else {
        // Automatically clear stale or non-qualifying coupon
        await this.prisma.cart.update({
          where: { id: cart.id },
          data: { couponCode: null },
        });
      }
    }

    const total = Math.max(0, subtotal - discount);

    return {
      id: cart.id,
      items: formattedItems,
      subtotal,
      discount,
      couponCode: couponValid ? cart.couponCode : null,
      total,
      itemCount: formattedItems.reduce((acc, curr) => acc + curr.quantity, 0),
    };
  }

  /**
   * Add variant to cart with server-side inventory verification
   */
  async addItem(dto: AddToCartDto, userId?: string, sessionId?: string) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { id: dto.variantId },
    });

    if (!variant) {
      throw new NotFoundException("Product variant not found");
    }

    if (variant.stock <= 0) {
      throw new BadRequestException("This product variant is currently out of stock");
    }

    const cart = await this.getOrCreateCart(userId, sessionId);

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: cart.id,
          variantId: dto.variantId,
        },
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + dto.quantity;
      if (newQuantity > variant.stock) {
        throw new BadRequestException(
          `Requested quantity exceeds available inventory (${variant.stock} in stock)`,
        );
      }

      await this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    } else {
      if (dto.quantity > variant.stock) {
        throw new BadRequestException(
          `Requested quantity exceeds available inventory (${variant.stock} in stock)`,
        );
      }

      await this.prisma.cartItem.create({
        data: {
          cartId: cart.id,
          variantId: dto.variantId,
          quantity: dto.quantity,
        },
      });
    }

    return this.getCart(userId, sessionId);
  }

  /**
   * Update item quantity
   */
  async updateItem(
    itemId: string,
    quantity: number,
    userId?: string,
    sessionId?: string,
  ) {
    const cart = await this.getOrCreateCart(userId, sessionId);

    const item = await this.prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cartId: cart.id,
      },
      include: { variant: true },
    });

    if (!item) {
      throw new NotFoundException("Item not found in your cart");
    }

    if (quantity <= 0) {
      await this.prisma.cartItem.delete({
        where: { id: item.id },
      });
    } else {
      if (quantity > item.variant.stock) {
        throw new BadRequestException(
          `Requested quantity exceeds available stock (${item.variant.stock})`,
        );
      }

      await this.prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity },
      });
    }

    return this.getCart(userId, sessionId);
  }

  /**
   * Remove item from cart
   */
  async removeItem(itemId: string, userId?: string, sessionId?: string) {
    const cart = await this.getOrCreateCart(userId, sessionId);

    const item = await this.prisma.cartItem.findFirst({
      where: {
        id: itemId,
        cartId: cart.id,
      },
    });

    if (!item) {
      throw new NotFoundException("Item not found in your cart");
    }

    await this.prisma.cartItem.delete({
      where: { id: item.id },
    });

    return this.getCart(userId, sessionId);
  }

  /**
   * Apply promotional coupon code
   */
  async applyCoupon(code: string, userId?: string, sessionId?: string) {
    const couponCode = code.trim().toUpperCase();
    const coupon = await this.prisma.coupon.findUnique({
      where: { code: couponCode },
    });

    if (!coupon || !coupon.isActive) {
      throw new BadRequestException("Invalid or inactive coupon code");
    }

    const now = new Date();
    if (now < coupon.validFrom || now > coupon.validUntil) {
      throw new BadRequestException("Coupon has expired or is not yet valid");
    }

    if (coupon.usedCount >= coupon.maxUses) {
      throw new BadRequestException("Coupon usage limit has been reached");
    }

    const cart = await this.getOrCreateCart(userId, sessionId);

    // Verify minimum spend against current subtotal
    const cartDetails = await this.getCart(userId, sessionId);
    if (cartDetails.subtotal < coupon.minSpend) {
      const minSpendFormatted = (coupon.minSpend / 100).toFixed(2);
      throw new BadRequestException(
        `This coupon requires a minimum spend of $${minSpendFormatted}`,
      );
    }

    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { couponCode },
    });

    return this.getCart(userId, sessionId);
  }

  /**
   * Remove active coupon from cart
   */
  async removeCoupon(userId?: string, sessionId?: string) {
    const cart = await this.getOrCreateCart(userId, sessionId);

    await this.prisma.cart.update({
      where: { id: cart.id },
      data: { couponCode: null },
    });

    return this.getCart(userId, sessionId);
  }

  /**
   * Merge guest cart into user cart when guest logs in
   */
  async mergeCart(guestSessionId: string, userId: string) {
    const guestCart = await this.prisma.cart.findUnique({
      where: { sessionId: guestSessionId },
      include: { items: true },
    });

    if (!guestCart || guestCart.items.length === 0) {
      return this.getCart(userId);
    }

    const userCart = await this.getOrCreateCart(userId);

    for (const gItem of guestCart.items) {
      const existingUserItem = await this.prisma.cartItem.findUnique({
        where: {
          cartId_variantId: {
            cartId: userCart.id,
            variantId: gItem.variantId,
          },
        },
      });

      const variant = await this.prisma.productVariant.findUnique({
        where: { id: gItem.variantId },
      });

      if (!variant) continue;

      if (existingUserItem) {
        const mergedQty = Math.min(
          existingUserItem.quantity + gItem.quantity,
          variant.stock,
        );
        await this.prisma.cartItem.update({
          where: { id: existingUserItem.id },
          data: { quantity: mergedQty },
        });
      } else {
        const initialQty = Math.min(gItem.quantity, variant.stock);
        if (initialQty > 0) {
          await this.prisma.cartItem.create({
            data: {
              cartId: userCart.id,
              variantId: gItem.variantId,
              quantity: initialQty,
            },
          });
        }
      }
    }

    // Delete guest cart once merged
    await this.prisma.cart.delete({
      where: { id: guestCart.id },
    });

    return this.getCart(userId);
  }

  /**
   * Clear all items in cart after order checkout
   */
  async clearCart(cartId: string) {
    await this.prisma.cartItem.deleteMany({
      where: { cartId },
    });
    await this.prisma.cart.update({
      where: { id: cartId },
      data: { couponCode: null },
    });
  }
}
