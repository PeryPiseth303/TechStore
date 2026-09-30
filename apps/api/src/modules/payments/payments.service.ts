import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Logger,
} from "@nestjs/common";
import Stripe from "stripe";
import { PaymentStatus, OrderStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { CreateCheckoutSessionDto, RefundOrderDto } from "./dto/payment.dto";

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);
  private stripe: Stripe;

  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {
    const stripeKey =
      process.env.STRIPE_SECRET_KEY || "sk_test_dummy_key_for_dev_mode";
    this.stripe = new Stripe(stripeKey, {
      apiVersion: "2024-06-20" as any,
    });
  }

  /**
   * Create a Stripe Checkout session strictly from server-validated Order details
   */
  async createCheckoutSession(dto: CreateCheckoutSessionDto, userId?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: {
        items: true,
        user: { select: { email: true } },
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with ID '${dto.orderId}' not found`);
    }

    if (userId && order.userId && order.userId !== userId) {
      throw new ForbiddenException("You are not authorized to pay for this order");
    }

    if (order.paymentStatus === PaymentStatus.SUCCEEDED) {
      throw new BadRequestException("This order has already been paid for");
    }

    const storefrontUrl =
      process.env.STOREFRONT_URL || "http://localhost:3000";

    // Build Stripe line items exclusively from verified order items in DB
    const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] =
      order.items.map((item) => ({
        price_data: {
          currency: order.currency,
          unit_amount: item.price, // Stored in cents
          product_data: {
            name: `${item.productTitle} - ${item.variantName}`,
            images: item.imageUrl ? [item.imageUrl] : [],
          },
        },
        quantity: item.quantity,
      }));

    // Add shipping fee if applicable
    if (order.shippingFee > 0) {
      line_items.push({
        price_data: {
          currency: order.currency,
          unit_amount: order.shippingFee,
          product_data: {
            name: "Insured Express Shipping",
          },
        },
        quantity: 1,
      });
    }

    // Add tax if applicable
    if (order.tax > 0) {
      line_items.push({
        price_data: {
          currency: order.currency,
          unit_amount: order.tax,
          product_data: {
            name: "Sales Tax (Estimated)",
          },
        },
        quantity: 1,
      });
    }

    const discounts: Stripe.Checkout.SessionCreateParams.Discount[] = [];

    // If discount was applied, create ephemeral coupon in Stripe
    if (order.discount > 0) {
      try {
        const stripeCoupon = await this.stripe.coupons.create({
          amount_off: order.discount,
          currency: order.currency,
          duration: "once",
          name: "Promotional Discount",
        });
        discounts.push({ coupon: stripeCoupon.id });
      } catch (err: any) {
        this.logger.warn(`Failed to create Stripe coupon: ${err.message}`);
      }
    }

    const customerEmail = order.user?.email || order.guestEmail || undefined;

    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      customer_email: customerEmail,
      client_reference_id: order.id,
      success_url: `${storefrontUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_number=${order.orderNumber}`,
      cancel_url: `${storefrontUrl}/checkout?canceled=true&order_number=${order.orderNumber}`,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        userId: order.userId || "",
      },
    };

    if (discounts.length > 0) {
      sessionParams.discounts = discounts;
    }

    const session = await this.stripe.checkout.sessions.create(sessionParams);

    // Save Stripe session reference
    await this.prisma.order.update({
      where: { id: order.id },
      data: {
        stripeSessionId: session.id,
        paymentStatus: PaymentStatus.PROCESSING,
      },
    });

    return {
      sessionId: session.id,
      url: session.url,
      orderNumber: order.orderNumber,
    };
  }

  /**
   * Idempotent Stripe Webhook Handler with cryptographic HMAC signature verification
   */
  async handleWebhook(rawBody: Buffer, signature: string) {
    const webhookSecret =
      process.env.STRIPE_WEBHOOK_SECRET || "whsec_fallback_dev";

    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (err: any) {
      this.logger.error(`⚠️ Webhook signature verification failed: ${err.message}`);
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }

    this.logger.log(`Received Stripe Webhook Event: ${event.type} [${event.id}]`);

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        await this.handleCheckoutSessionCompleted(session);
        break;
      }

      case "charge.refunded": {
        const charge = event.data.object as Stripe.Charge;
        await this.handleChargeRefunded(charge);
        break;
      }

      default:
        this.logger.log(`Unhandled webhook event type: ${event.type}`);
    }

    return { received: true };
  }

  /**
   * Process successful payment: decrement stock, mark order PAID
   */
  private async handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
    const orderId = session.metadata?.orderId || session.client_reference_id;

    if (!orderId) {
      this.logger.warn("Webhook session missing orderId in metadata");
      return;
    }

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      this.logger.warn(`Order '${orderId}' not found during webhook processing`);
      return;
    }

    // Idempotency check: don't double-process already fulfilled orders
    if (order.paymentStatus === PaymentStatus.SUCCEEDED) {
      this.logger.log(`Order '${orderId}' already paid. Skipping redundant processing.`);
      return;
    }

    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id || null;

    // Transactionally update order status and decrement inventory
    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: PaymentStatus.SUCCEEDED,
          status: OrderStatus.PAID,
          stripePaymentIntentId: paymentIntentId,
        },
      });

      // Atomic inventory deduction
      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }
    });

    // Record audit event
    await this.auditService.log({
      actorId: order.userId || undefined,
      actorEmail: order.guestEmail || undefined,
      action: "ORDER_PAID",
      resource: "Order",
      resourceId: order.id,
      ipAddress: "127.0.0.1",
      details: {
        orderNumber: order.orderNumber,
        stripePaymentIntentId: paymentIntentId,
        total: order.total,
      },
    });

    this.logger.log(`✅ Order '${order.orderNumber}' successfully marked as PAID`);
  }

  /**
   * Process Stripe refund: mark order REFUNDED, restore inventory
   */
  private async handleChargeRefunded(charge: Stripe.Charge) {
    const paymentIntentId =
      typeof charge.payment_intent === "string"
        ? charge.payment_intent
        : charge.payment_intent?.id;

    if (!paymentIntentId) return;

    const order = await this.prisma.order.findUnique({
      where: { stripePaymentIntentId: paymentIntentId },
      include: { items: true },
    });

    if (!order || order.paymentStatus === PaymentStatus.REFUNDED) {
      return;
    }

    // Transactionally update order and restore inventory
    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: PaymentStatus.REFUNDED,
          status: OrderStatus.REFUNDED,
        },
      });

      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
    });

    await this.auditService.log({
      action: "ORDER_REFUNDED",
      resource: "Order",
      resourceId: order.id,
      ipAddress: "127.0.0.1",
      details: {
        orderNumber: order.orderNumber,
        refundAmount: charge.amount_refunded,
      },
    });

    this.logger.log(`🔄 Order '${order.orderNumber}' refunded and inventory restored`);
  }

  /**
   * Admin-initiated full or partial refund through Stripe API
   */
  async refundOrder(
    dto: RefundOrderDto,
    actorId: string,
    actorEmail: string,
    ipAddress = "127.0.0.1",
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { items: true },
    });

    if (!order) {
      throw new NotFoundException(`Order '${dto.orderId}' not found`);
    }

    if (order.paymentStatus !== PaymentStatus.SUCCEEDED) {
      throw new BadRequestException("Only succeeded orders can be refunded");
    }

    if (!order.stripePaymentIntentId) {
      throw new BadRequestException("No Stripe payment intent found for this order");
    }

    const refund = await this.stripe.refunds.create({
      payment_intent: order.stripePaymentIntentId,
      amount: dto.amount,
      reason: "requested_by_customer",
    });

    // Mark as refunded and restore stock
    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          paymentStatus: PaymentStatus.REFUNDED,
          status: OrderStatus.REFUNDED,
        },
      });

      for (const item of order.items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }
    });

    await this.auditService.log({
      actorId,
      actorEmail,
      action: "ORDER_REFUND_INITIATED",
      resource: "Order",
      resourceId: order.id,
      ipAddress,
      details: {
        refundId: refund.id,
        amount: dto.amount || order.total,
        reason: dto.reason,
      },
    });

    return {
      success: true,
      refundId: refund.id,
      orderNumber: order.orderNumber,
      status: OrderStatus.REFUNDED,
    };
  }
}
