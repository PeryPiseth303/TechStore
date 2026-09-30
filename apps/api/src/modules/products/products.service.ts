import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { SearchService } from "../search/search.service";
import {
  ProductFilterDto,
  ProductSortOption,
  CreateProductDto,
  UpdateProductDto,
} from "./dto/product.dto";

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly searchService: SearchService,
  ) {}

  /**
   * Search and filter products with pagination
   */
  async findAll(filter: ProductFilterDto, includeUnpublished = false) {
    const {
      brandSlug,
      categorySlug,
      minPrice,
      maxPrice,
      ram,
      storage,
      color,
      minRating,
      search,
      sort,
      page = 1,
      limit = 20,
    } = filter;

    const where: Prisma.ProductWhereInput = {};

    if (!includeUnpublished) {
      where.isPublished = true;
    }

    if (brandSlug) {
      where.brand = { slug: brandSlug };
    }

    if (categorySlug) {
      where.category = { slug: categorySlug };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.basePrice = {};
      if (minPrice !== undefined) where.basePrice.gte = minPrice;
      if (maxPrice !== undefined) where.basePrice.lte = maxPrice;
    }

    if (minRating !== undefined) {
      where.rating = { gte: minRating };
    }

    if (search && search.trim().length > 0) {
      const q = search.trim();
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { subtitle: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { tags: { hasSome: [q.toLowerCase()] } },
        { brand: { name: { contains: q, mode: "insensitive" } } },
      ];
    }

    // Filter by variant specs if provided
    const variantConditions: Prisma.ProductVariantWhereInput = {};
    if (color && color.length > 0) {
      variantConditions.color = { in: color, mode: "insensitive" };
    }
    if (storage && storage.length > 0) {
      variantConditions.storage = { in: storage, mode: "insensitive" };
    }
    if (ram && ram.length > 0) {
      variantConditions.ram = { in: ram, mode: "insensitive" };
    }

    if (Object.keys(variantConditions).length > 0) {
      where.variants = { some: variantConditions };
    }

    // Determine sorting
    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
    switch (sort) {
      case ProductSortOption.PRICE_ASC:
        orderBy = { basePrice: "asc" };
        break;
      case ProductSortOption.PRICE_DESC:
        orderBy = { basePrice: "desc" };
        break;
      case ProductSortOption.RATING_DESC:
        orderBy = { rating: "desc" };
        break;
      case ProductSortOption.POPULAR:
        orderBy = { reviewCount: "desc" };
        break;
      case ProductSortOption.NEWEST:
      default:
        orderBy = { createdAt: "desc" };
        break;
    }

    const skip = (page - 1) * limit;

    const [total, products] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          brand: true,
          category: true,
          variants: {
            orderBy: { price: "asc" },
            take: 5,
          },
        },
      }),
    ]);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Find product details by slug with variants, grouped specs, and related items
   */
  async findBySlug(slug: string) {
    const product = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        brand: true,
        category: true,
        variants: {
          orderBy: { price: "asc" },
        },
        specifications: {
          orderBy: [{ group: "asc" }, { order: "asc" }],
        },
        reviews: {
          where: { isApproved: true },
          take: 5,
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
        },
      },
    });

    if (!product || !product.isPublished) {
      throw new NotFoundException(`Product '${slug}' not found`);
    }

    // Group specifications by group
    const groupedSpecs: Record<string, Array<{ name: string; value: string }>> = {};
    for (const spec of product.specifications) {
      if (!groupedSpecs[spec.group]) {
        groupedSpecs[spec.group] = [];
      }
      groupedSpecs[spec.group].push({
        name: spec.name,
        value: spec.value,
      });
    }

    // Find related products in same category or brand
    const relatedProducts = await this.prisma.product.findMany({
      where: {
        id: { not: product.id },
        isPublished: true,
        OR: [
          { categoryId: product.categoryId },
          { brandId: product.brandId },
        ],
      },
      take: 4,
      include: {
        brand: true,
        category: true,
        variants: {
          take: 1,
          orderBy: { price: "asc" },
        },
      },
    });

    return {
      ...product,
      groupedSpecs,
      relatedProducts,
    };
  }

  /**
   * Find single product by ID
   */
  async findById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        brand: true,
        category: true,
        variants: { orderBy: { price: "asc" } },
        specifications: { orderBy: [{ group: "asc" }, { order: "asc" }] },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID '${id}' not found`);
    }

    return product;
  }

  /**
   * Featured products for homepage
   */
  async getFeatured(limit = 6) {
    return this.prisma.product.findMany({
      where: {
        isFeatured: true,
        isPublished: true,
      },
      take: limit,
      include: {
        brand: true,
        category: true,
        variants: {
          orderBy: { price: "asc" },
          take: 2,
        },
      },
      orderBy: { rating: "desc" },
    });
  }

  /**
   * New arrivals showcase
   */
  async getNewArrivals(limit = 8) {
    return this.prisma.product.findMany({
      where: { isPublished: true },
      take: limit,
      include: {
        brand: true,
        category: true,
        variants: {
          orderBy: { price: "asc" },
          take: 2,
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Side-by-side comparison of up to 4 products with unified specs matrix
   */
  async compareProducts(identifiers: string[]) {
    if (!identifiers || identifiers.length < 2) {
      throw new BadRequestException("Provide at least 2 products to compare");
    }
    if (identifiers.length > 4) {
      throw new BadRequestException("You can compare a maximum of 4 products side by side");
    }

    const products = await this.prisma.product.findMany({
      where: {
        OR: [
          { id: { in: identifiers } },
          { slug: { in: identifiers } },
        ],
        isPublished: true,
      },
      include: {
        brand: true,
        category: true,
        variants: {
          orderBy: { price: "asc" },
        },
        specifications: {
          orderBy: [{ group: "asc" }, { order: "asc" }],
        },
      },
    });

    if (products.length === 0) {
      throw new NotFoundException("None of the specified products were found");
    }

    // Build unified specification comparison matrix
    const allGroups = new Map<string, Set<string>>();
    for (const p of products) {
      for (const s of p.specifications) {
        if (!allGroups.has(s.group)) {
          allGroups.set(s.group, new Set());
        }
        allGroups.get(s.group)!.add(s.name);
      }
    }

    const specMatrix: Array<{
      group: string;
      features: Array<{
        name: string;
        values: Record<string, string | null>;
      }>;
    }> = [];

    for (const [group, featureNames] of allGroups.entries()) {
      const features: Array<{ name: string; values: Record<string, string | null> }> = [];

      for (const featName of featureNames) {
        const values: Record<string, string | null> = {};
        for (const p of products) {
          const found = p.specifications.find(
            (s) => s.group === group && s.name === featName,
          );
          values[p.id] = found ? found.value : null;
        }
        features.push({ name: featName, values });
      }

      specMatrix.push({ group, features });
    }

    return {
      products,
      specMatrix,
    };
  }

  /**
   * Get all categories with hierarchical child relations and product counts
   */
  async getCategories() {
    return this.prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          include: {
            _count: {
              select: { products: { where: { isPublished: true } } },
            },
          },
        },
        _count: {
          select: { products: { where: { isPublished: true } } },
        },
      },
      orderBy: { name: "asc" },
    });
  }

  /**
   * Get all brands with published product counts
   */
  async getBrands() {
    return this.prisma.brand.findMany({
      include: {
        _count: {
          select: { products: { where: { isPublished: true } } },
        },
      },
      orderBy: { name: "asc" },
    });
  }

  /**
   * Create product with variants and specifications (Admin)
   */
  async createProduct(dto: CreateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { slug: dto.slug },
    });
    if (existing) {
      throw new BadRequestException(`Product with slug '${dto.slug}' already exists`);
    }

    const product = await this.prisma.product.create({
      data: {
        title: dto.title,
        slug: dto.slug,
        subtitle: dto.subtitle,
        description: dto.description,
        brandId: dto.brandId,
        categoryId: dto.categoryId,
        basePrice: dto.basePrice,
        isFeatured: dto.isFeatured ?? false,
        isPublished: dto.isPublished ?? true,
        tags: dto.tags,
        model3dUrl: dto.model3dUrl,
        seoTitle: dto.seoTitle,
        seoDescription: dto.seoDescription,
        variants: {
          create: dto.variants.map((v) => ({
            sku: v.sku,
            name: v.name,
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            stock: v.stock,
            color: v.color,
            storage: v.storage,
            ram: v.ram,
            images: v.images,
            isDefault: v.isDefault ?? false,
          })),
        },
        specifications: {
          create: dto.specifications.map((s) => ({
            group: s.group,
            name: s.name,
            value: s.value,
            order: s.order ?? 0,
          })),
        },
      },
      include: {
        brand: true,
        category: true,
        variants: true,
        specifications: true,
      },
    });

    // Synchronize into search index
    await this.searchService.syncProduct(product.id);

    return product;
  }

  /**
   * Update product (Admin)
   */
  async updateProduct(id: string, dto: UpdateProductDto) {
    await this.findById(id);

    const updated = await this.prisma.product.update({
      where: { id },
      data: {
        title: dto.title,
        subtitle: dto.subtitle,
        description: dto.description,
        brandId: dto.brandId,
        categoryId: dto.categoryId,
        basePrice: dto.basePrice,
        isFeatured: dto.isFeatured,
        isPublished: dto.isPublished,
        tags: dto.tags,
        model3dUrl: dto.model3dUrl,
        seoTitle: dto.seoTitle,
        seoDescription: dto.seoDescription,
      },
      include: {
        brand: true,
        category: true,
        variants: true,
      },
    });

    await this.searchService.syncProduct(updated.id);

    return updated;
  }

  /**
   * Delete product (Admin)
   */
  async deleteProduct(id: string) {
    await this.findById(id);

    return this.prisma.product.delete({
      where: { id },
    });
  }
}
