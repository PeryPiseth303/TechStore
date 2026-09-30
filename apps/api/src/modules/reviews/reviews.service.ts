import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from "@nestjs/common";
import { PaymentStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SearchService } from "../search/search.service";
import { AuditService } from "../audit/audit.service";
import { CreateReviewDto } from "./dto/review.dto";

@Injectable()
export class ReviewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly searchService: SearchService,
    private readonly auditService: AuditService,
  ) {}

  /**
   * Helper to recalculate aggregate rating and count for a product
   */
  private async recalculateProductRating(productId: string) {
    const reviews = await this.prisma.productReview.findMany({
      where: {
        productId,
        isApproved: true,
      },
      select: { rating: true },
    });

    const count = reviews.length;
    const avg =
      count > 0
        ? Math.round((reviews.reduce((acc, r) => acc + r.rating, 0) / count) * 10) / 10
        : 0;

    await this.prisma.product.update({
      where: { id: productId },
      data: {
        rating: avg,
        reviewCount: count,
      },
    });

    // Update search engine document with fresh rating
    await this.searchService.syncProduct(productId);
  }

  /**
   * Create a review with automatic verified purchaser check
   */
  async createReview(productId: string, userId: string, dto: CreateReviewDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Product '${productId}' not found`);
    }

    const existingReview = await this.prisma.productReview.findFirst({
      where: { productId, userId },
    });

    if (existingReview) {
      throw new BadRequestException("You have already submitted a review for this product");
    }

    // Verify if user bought this product previously
    const verifiedOrder = await this.prisma.order.findFirst({
      where: {
        userId,
        paymentStatus: PaymentStatus.SUCCEEDED,
        items: {
          some: {
            variant: {
              productId,
            },
          },
        },
      },
    });

    const review = await this.prisma.productReview.create({
      data: {
        productId,
        userId,
        rating: dto.rating,
        title: dto.title,
        comment: dto.comment,
        isVerifiedPurchase: !!verifiedOrder,
        isApproved: true, // Auto-approve or filter via moderation
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    await this.recalculateProductRating(productId);

    return review;
  }

  /**
   * Get approved reviews for a product with pagination
   */
  async getProductReviews(productId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [total, reviews] = await Promise.all([
      this.prisma.productReview.count({
        where: { productId, isApproved: true },
      }),
      this.prisma.productReview.findMany({
        where: { productId, isApproved: true },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      }),
    ]);

    return {
      reviews,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Admin: Moderate review (approve or reject)
   */
  async moderateReview(
    reviewId: string,
    isApproved: boolean,
    actorId: string,
    actorEmail: string,
    ipAddress = "127.0.0.1",
  ) {
    const review = await this.prisma.productReview.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException(`Review '${reviewId}' not found`);
    }

    const updated = await this.prisma.productReview.update({
      where: { id: reviewId },
      data: { isApproved },
    });

    await this.recalculateProductRating(review.productId);

    await this.auditService.log({
      actorId,
      actorEmail,
      action: "REVIEW_MODERATED",
      resource: "ProductReview",
      resourceId: reviewId,
      ipAddress,
      details: {
        productId: review.productId,
        isApproved,
      },
    });

    return updated;
  }

  /**
   * Delete review (author or admin)
   */
  async deleteReview(reviewId: string, userId: string, isAdmin = false) {
    const review = await this.prisma.productReview.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      throw new NotFoundException(`Review '${reviewId}' not found`);
    }

    if (!isAdmin && review.userId !== userId) {
      throw new ForbiddenException("You cannot delete another user's review");
    }

    await this.prisma.productReview.delete({
      where: { id: reviewId },
    });

    await this.recalculateProductRating(review.productId);

    return { success: true };
  }
}
