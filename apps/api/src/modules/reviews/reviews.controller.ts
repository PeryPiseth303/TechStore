import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { FastifyRequest } from "fastify";
import { UserRole } from "@prisma/client";
import { ReviewsService } from "./reviews.service";
import { CreateReviewDto, ModerateReviewDto } from "./dto/review.dto";
import { Public } from "../../common/decorators/public.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";

@ApiTags("Product Reviews")
@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Public()
  @Get("products/:productId/reviews")
  @ApiOperation({ summary: "Get approved reviews for a product" })
  @ApiResponse({ status: 200, description: "Paginated list of reviews" })
  async getProductReviews(
    @Param("productId") productId: string,
    @Query("page") page = 1,
    @Query("limit") limit = 10,
  ) {
    return this.reviewsService.getProductReviews(
      productId,
      Number(page),
      Number(limit),
    );
  }

  @Post("products/:productId/reviews")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Submit a review for a product" })
  async createReview(
    @Param("productId") productId: string,
    @Body() dto: CreateReviewDto,
    @CurrentUser() user: any,
  ) {
    return this.reviewsService.createReview(productId, user.id, dto);
  }

  @Patch("reviews/:id/moderate")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.CONTENT_EDITOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Moderate a customer review (Admin/Manager/Editor)" })
  async moderateReview(
    @Param("id") reviewId: string,
    @Body() dto: ModerateReviewDto,
    @CurrentUser() user: any,
    @Req() req: FastifyRequest,
  ) {
    return this.reviewsService.moderateReview(
      reviewId,
      dto.isApproved,
      user.id,
      user.email,
      req.ip || "127.0.0.1",
    );
  }

  @Delete("reviews/:id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete a review (Author or Admin)" })
  async deleteReview(
    @Param("id") reviewId: string,
    @CurrentUser() user: any,
  ) {
    const isAdmin =
      user.role === UserRole.SUPER_ADMIN ||
      user.role === UserRole.MANAGER;

    return this.reviewsService.deleteReview(reviewId, user.id, isAdmin);
  }
}
