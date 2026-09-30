import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Headers,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { CartService } from "./cart.service";
import {
  AddToCartDto,
  UpdateCartItemDto,
  ApplyCouponDto,
  MergeCartDto,
} from "./dto/cart.dto";
import { Public } from "../../common/decorators/public.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";

@ApiTags("Shopping Cart")
@Controller("cart")
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: "Get current cart details with calculated totals" })
  @ApiResponse({ status: 200, description: "Calculated cart" })
  async getCart(
    @CurrentUser() user?: any,
    @Headers("x-session-id") sessionId?: string,
  ) {
    return this.cartService.getCart(user?.id, sessionId);
  }

  @Public()
  @Post("items")
  @ApiOperation({ summary: "Add an item to the shopping cart" })
  async addItem(
    @Body() dto: AddToCartDto,
    @CurrentUser() user?: any,
    @Headers("x-session-id") sessionId?: string,
  ) {
    return this.cartService.addItem(dto, user?.id, sessionId);
  }

  @Public()
  @Patch("items/:id")
  @ApiOperation({ summary: "Update quantity of a cart item" })
  async updateItem(
    @Param("id") itemId: string,
    @Body() dto: UpdateCartItemDto,
    @CurrentUser() user?: any,
    @Headers("x-session-id") sessionId?: string,
  ) {
    return this.cartService.updateItem(itemId, dto.quantity, user?.id, sessionId);
  }

  @Public()
  @Delete("items/:id")
  @ApiOperation({ summary: "Remove item from cart" })
  async removeItem(
    @Param("id") itemId: string,
    @CurrentUser() user?: any,
    @Headers("x-session-id") sessionId?: string,
  ) {
    return this.cartService.removeItem(itemId, user?.id, sessionId);
  }

  @Public()
  @Post("coupon")
  @ApiOperation({ summary: "Apply discount coupon code" })
  async applyCoupon(
    @Body() dto: ApplyCouponDto,
    @CurrentUser() user?: any,
    @Headers("x-session-id") sessionId?: string,
  ) {
    return this.cartService.applyCoupon(dto.code, user?.id, sessionId);
  }

  @Public()
  @Delete("coupon")
  @ApiOperation({ summary: "Remove applied coupon code" })
  async removeCoupon(
    @CurrentUser() user?: any,
    @Headers("x-session-id") sessionId?: string,
  ) {
    return this.cartService.removeCoupon(user?.id, sessionId);
  }

  @Post("merge")
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: "Merge guest session cart into authenticated user cart" })
  async mergeCart(
    @Body() dto: MergeCartDto,
    @CurrentUser() user: any,
  ) {
    return this.cartService.mergeCart(dto.guestSessionId, user.id);
  }
}
