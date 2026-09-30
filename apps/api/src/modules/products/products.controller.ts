import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { ProductsService } from "./products.service";
import {
  ProductFilterDto,
  CreateProductDto,
  UpdateProductDto,
} from "./dto/product.dto";
import { Public } from "../../common/decorators/public.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { RolesGuard } from "../../common/guards/roles.guard";

@ApiTags("Products & Catalog")
@Controller("products")
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: "Get catalog products with filters, sorting & pagination" })
  @ApiResponse({ status: 200, description: "Paginated product list" })
  async findAll(@Query() filter: ProductFilterDto) {
    return this.productsService.findAll(filter);
  }

  @Public()
  @Get("featured")
  @ApiOperation({ summary: "Get featured flagship products" })
  async getFeatured(@Query("limit") limit?: number) {
    return this.productsService.getFeatured(limit ? Number(limit) : 6);
  }

  @Public()
  @Get("new-arrivals")
  @ApiOperation({ summary: "Get newly arrived products" })
  async getNewArrivals(@Query("limit") limit?: number) {
    return this.productsService.getNewArrivals(limit ? Number(limit) : 8);
  }

  @Public()
  @Get("categories")
  @ApiOperation({ summary: "Get category taxonomy hierarchy with counts" })
  async getCategories() {
    return this.productsService.getCategories();
  }

  @Public()
  @Get("brands")
  @ApiOperation({ summary: "Get brands list with product counts" })
  async getBrands() {
    return this.productsService.getBrands();
  }

  @Public()
  @Get("compare")
  @ApiOperation({ summary: "Compare up to 4 products side by side with specs matrix" })
  async compareProducts(@Query("items") items: string) {
    const identifiers = (items || "").split(",").map((s) => s.trim()).filter(Boolean);
    return this.productsService.compareProducts(identifiers);
  }

  @Public()
  @Get(":slug")
  @ApiOperation({ summary: "Get single product by slug with variants & specs" })
  async findBySlug(@Param("slug") slug: string) {
    return this.productsService.findBySlug(slug);
  }

  // ============================================================================
  // RBAC Admin Endpoints
  // ============================================================================

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.CONTENT_EDITOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Create a new product (Admin/Manager/Editor)" })
  async createProduct(@Body() dto: CreateProductDto) {
    return this.productsService.createProduct(dto);
  }

  @Put(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER, UserRole.CONTENT_EDITOR)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Update product details (Admin/Manager/Editor)" })
  async updateProduct(
    @Param("id") id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.productsService.updateProduct(id, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN, UserRole.MANAGER)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Delete product (Super Admin / Manager)" })
  async deleteProduct(@Param("id") id: string) {
    return this.productsService.deleteProduct(id);
  }
}
