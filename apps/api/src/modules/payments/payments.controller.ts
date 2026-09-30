import {
  Controller,
  Post,
  Body,
  Req,
  Headers,
  UseGuards,
  BadRequestException,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { FastifyRequest } from "fastify";
import { UserRole } from "@prisma/client";
import { PaymentsService } from "./payments.service";
import { CreateCheckoutSessionDto, RefundOrderDto } from "./dto/payment.dto";
import { Public } from "../../common/decorators/public.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";

@ApiTags("Payments & Stripe")
@Controller("payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Public()
  @Post("create-checkout-session")
  @ApiOperation({ summary: "Create Stripe Checkout session for an order" })
  async createCheckoutSession(
    @Body() dto: CreateCheckoutSessionDto,
    @CurrentUser() user?: any,
  ) {
    return this.paymentsService.createCheckoutSession(dto, user?.id);
  }

  @Public()
  @Post("webhook")
  @ApiOperation({ summary: "Stripe signed webhook endpoint" })
  async handleWebhook(
    @Req() req: FastifyRequest,
    @Headers("stripe-signature") signature: string,
  ) {
    if (!signature) {
      throw new BadRequestException("Missing stripe-signature header");
    }

    const rawBody =
      (req as any).rawBody || Buffer.from(JSON.stringify(req.body));
    return this.paymentsService.handleWebhook(rawBody, signature);
  }

  @Post("refund")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Refund an order through Stripe (Admin/Manager)" })
  async refundOrder(
    @Body() dto: RefundOrderDto,
    @CurrentUser() user: any,
    @Req() req: FastifyRequest,
  ) {
    return this.paymentsService.refundOrder(
      dto,
      user.id,
      user.email,
      req.ip || "127.0.0.1",
    );
  }
}
