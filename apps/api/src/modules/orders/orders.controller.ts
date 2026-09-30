import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Req,
  Headers,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { FastifyRequest } from "fastify";
import { UserRole } from "@prisma/client";
import { OrdersService } from "./orders.service";
import {
  CreateOrderDto,
  UpdateOrderStatusDto,
  OrderFilterDto,
} from "./dto/order.dto";
import { Public } from "../../common/decorators/public.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";

@ApiTags("Orders & Checkout")
@Controller("orders")
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: "Create an order from the active shopping cart" })
  @ApiResponse({ status: 201, description: "Order created successfully" })
  async createOrder(
    @Body() dto: CreateOrderDto,
    @Req() req: FastifyRequest,
    @CurrentUser() user?: any,
    @Headers("x-session-id") sessionId?: string,
  ) {
    const ip = req.ip || "127.0.0.1";
    return this.ordersService.createOrderFromCart(
      dto,
      user?.id,
      sessionId,
      ip,
    );
  }

  @Get("mine")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get order history for current authenticated user" })
  async getMyOrders(
    @CurrentUser() user: any,
    @Query("page") page = 1,
    @Query("limit") limit = 10,
  ) {
    return this.ordersService.getMyOrders(
      user.id,
      Number(page),
      Number(limit),
    );
  }

  @Public()
  @Get("track")
  @ApiOperation({ summary: "Public order tracking with email verification" })
  async trackOrder(
    @Query("orderNumber") orderNumber: string,
    @Query("email") email: string,
  ) {
    return this.ordersService.trackOrder(orderNumber, email);
  }

  @Get(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get single order details by ID" })
  async getOrder(
    @Param("id") id: string,
    @CurrentUser() user: any,
  ) {
    const isAdmin =
      user.role === UserRole.SUPER_ADMIN ||
      user.role === UserRole.MANAGER ||
      user.role === UserRole.SUPPORT;

    return this.ordersService.getOrderById(id, user.id, isAdmin);
  }

  // ============================================================================
  // RBAC Admin Endpoints
  // ============================================================================

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.SUPPORT)
  @ApiBearerAuth()
  @ApiOperation({ summary: "List all orders (Admin/Manager/Support)" })
  async getAllOrders(@Query() filter: OrderFilterDto) {
    return this.ordersService.getAllOrders(filter);
  }

  @Patch(":id/status")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.SUPPORT)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update order status and tracking info" })
  async updateOrderStatus(
    @Param("id") id: string,
    @Body() dto: UpdateOrderStatusDto,
    @CurrentUser() user: any,
    @Req() req: FastifyRequest,
  ) {
    return this.ordersService.updateOrderStatus(
      id,
      dto,
      user.id,
      user.email,
      req.ip || "127.0.0.1",
    );
  }
}
