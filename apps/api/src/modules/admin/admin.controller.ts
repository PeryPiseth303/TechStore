import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { FastifyRequest } from "fastify";
import { UserRole } from "@prisma/client";
import { AdminService } from "./admin.service";
import { CreateCouponDto, ToggleCouponDto } from "./dto/admin.dto";
import { Roles } from "../../common/decorators/roles.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";

@ApiTags("Admin Management")
@Controller("admin")
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("stats")
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: "Get dashboard KPIs, sales metrics & chart data" })
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get("coupons")
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.CONTENT_EDITOR)
  @ApiOperation({ summary: "Get all discount coupons" })
  async getCoupons() {
    return this.adminService.getCoupons();
  }

  @Post("coupons")
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: "Create a promotional discount coupon" })
  async createCoupon(
    @Body() dto: CreateCouponDto,
    @CurrentUser() user: any,
    @Req() req: FastifyRequest,
  ) {
    return this.adminService.createCoupon(
      dto,
      user.id,
      user.email,
      req.ip || "127.0.0.1",
    );
  }

  @Patch("coupons/:id/toggle")
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: "Toggle coupon active/inactive status" })
  async toggleCoupon(
    @Param("id") id: string,
    @Body() dto: ToggleCouponDto,
    @CurrentUser() user: any,
    @Req() req: FastifyRequest,
  ) {
    return this.adminService.toggleCoupon(
      id,
      dto,
      user.id,
      user.email,
      req.ip || "127.0.0.1",
    );
  }

  @Delete("coupons/:id")
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: "Delete coupon" })
  async deleteCoupon(
    @Param("id") id: string,
    @CurrentUser() user: any,
    @Req() req: FastifyRequest,
  ) {
    return this.adminService.deleteCoupon(
      id,
      user.id,
      user.email,
      req.ip || "127.0.0.1",
    );
  }

  @Get("reviews")
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.CONTENT_EDITOR)
  @ApiOperation({ summary: "Get all customer reviews for moderation queue" })
  async getAllReviews(
    @Query("page") page = 1,
    @Query("limit") limit = 20,
  ) {
    return this.adminService.getAllReviews(Number(page), Number(limit));
  }
}
