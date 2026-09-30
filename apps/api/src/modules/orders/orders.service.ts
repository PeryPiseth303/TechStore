import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from "@nestjs/common";
import { Prisma, OrderStatus, PaymentStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CartService } from "../cart/cart.service";
import { AuditService } from "../audit/audit.service";
import {
  CreateOrderDto,
  UpdateOrderStatusDto,
  OrderFilterDto,
} from "./dto/order.dto";

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly cartService: CartService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Create an order from active shopping cart with verified DB pricing
   */
  async createOrderFromCart(
    dto: CreateOrderDto,
    userId?: string,
    sessionId?: string,
    ipAddress = "127.0.0.1",
  ) {
    if (!userId && !dto.guestEmail) {
      throw new BadRequestException("Guest email is required for guest checkout");
    }

    // Server-side calculation from CartService
    const cart = await this.cartService.getCart(userId, sessionId);

    if (!cart.items || cart.items.length === 0) {
      throw new BadRequestException("Shopping cart is empty");
    }

    // Verify inventory availability for all items
    for (const item of cart.items) {
      const variant = await this.prisma.productVariant.findUnique({
        where: { id: item.variantId },
      });

      if (!variant) {
        throw new BadRequestException(`Variant '${item.variantName}' no longer exists`);
      }

      if (variant.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for '${item.variantName}'. Only ${variant.stock} available.`,
        );
      }
    }

    const subtotal = cart.subtotal;
    const discount = cart.discount;

    // Standard business rules: Free shipping over $100 (10000 cents), else $15 (1500 cents)
    const shippingFee = subtotal - discount >= 10000 ? 0 : 1500;
    // Estimated sales tax (8% standard estimate)
    const tax = Math.round((subtotal - discount) * 0.08);
    const total = Math.max(0, subtotal - discount + shippingFee + tax);

    // Generate unique human-readable order number: ORD-YYYY-XXXXXX
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `ORD-${year}-${randomSuffix}`;

    // Transactionally create order, order items, and clear cart
    const order = await this.prisma.$transaction(async (tx) => {
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: userId || null,
          guestEmail: userId ? null : dto.guestEmail?.toLowerCase(),
          status: OrderStatus.PENDING,
          paymentStatus: PaymentStatus.UNPAID,
          currency: "usd",
          subtotal,
          discount,
          shippingFee,
          tax,
          total,
          shippingAddress: dto.shippingAddress as any,
          items: {
            create: cart.items.map((item) => ({
              variantId: item.variantId,
              productTitle: item.productTitle,
              variantName: item.variantName,
              price: item.price, // Stamped at purchase time in cents
              quantity: item.quantity,
              imageUrl: item.imageUrl,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      return createdOrder;
    });

    // Clear user/guest cart once order record is created
    if (cart.id) {
      await this.cartService.clearCart(cart.id);
    }

    // Log security audit trail
    await this.auditService.log({
      actorId: userId || undefined,
      actorEmail: dto.guestEmail,
      action: "ORDER_CREATED",
      resource: "Order",
      resourceId: order.id,
      ipAddress,
      details: {
        orderNumber: order.orderNumber,
        total: order.total,
        itemCount: order.items.length,
      },
    });

    return order;
  }

  /**
   * Get orders for authenticated user
   */
  async getMyOrders(userId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where: { userId } }),
      this.prisma.order.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          items: true,
        },
      }),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Get single order by ID with IDOR protection
   */
  async getOrderById(orderId: string, userId?: string, isAdmin = false) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    if (!order) {
      throw new NotFoundException(`Order '${orderId}' not found`);
    }

    if (!isAdmin && order.userId !== userId) {
      throw new ForbiddenException("You do not have permission to view this order");
    }

    return order;
  }

  /**
   * Public tracking endpoint secured by email match verification
   */
  async trackOrder(orderNumber: string, email: string) {
    const order = await this.prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        user: { select: { email: true } },
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with tracking number '${orderNumber}' not found`);
    }

    const orderEmail = order.guestEmail || order.user?.email;
    if (!orderEmail || orderEmail.toLowerCase() !== email.toLowerCase().trim()) {
      throw new ForbiddenException("Email does not match this order's records");
    }

    return {
      orderNumber: order.orderNumber,
      status: order.status,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt,
      carrier: order.carrier,
      trackingNumber: order.trackingNumber,
      shippingAddress: order.shippingAddress,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingFee: order.shippingFee,
      tax: order.tax,
      total: order.total,
    };
  }

  /**
   * Admin: List all orders with filters and pagination
   */
  async getAllOrders(filter: OrderFilterDto) {
    const { status, paymentStatus, search, page = 1, limit = 20 } = filter;

    const where: Prisma.OrderWhereInput = {};

    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;

    if (search && search.trim().length > 0) {
      const q = search.trim();
      where.OR = [
        { orderNumber: { contains: q, mode: "insensitive" } },
        { guestEmail: { contains: q, mode: "insensitive" } },
        { user: { email: { contains: q, mode: "insensitive" } } },
        { user: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    const skip = (page - 1) * limit;

    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          items: true,
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
    ]);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Admin: Update order status, tracking, and carrier info
   */
  async updateOrderStatus(
    orderId: string,
    dto: UpdateOrderStatusDto,
    actorId: string,
    actorEmail: string,
    ipAddress = "127.0.0.1",
  ) {
    const existing = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!existing) {
      throw new NotFoundException(`Order '${orderId}' not found`);
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: dto.status,
        trackingNumber: dto.trackingNumber !== undefined ? dto.trackingNumber : existing.trackingNumber,
        carrier: dto.carrier !== undefined ? dto.carrier : existing.carrier,
        internalNotes: dto.internalNotes !== undefined ? dto.internalNotes : existing.internalNotes,
      },
      include: {
        items: true,
      },
    });

    await this.auditService.log({
      actorId,
      actorEmail,
      action: "ORDER_STATUS_UPDATED",
      resource: "Order",
      resourceId: orderId,
      ipAddress,
      details: {
        oldStatus: existing.status,
        newStatus: dto.status,
        trackingNumber: dto.trackingNumber,
        carrier: dto.carrier,
      },
    });

    return updated;
  }
}
