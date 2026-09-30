import { Injectable, OnModuleInit, Logger } from "@nestjs/common";
import { MeiliSearch } from "meilisearch";
import { PrismaService } from "../prisma/prisma.service";

export interface SearchProductDocument {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  description: string;
  brandName: string;
  brandSlug: string;
  categoryName: string;
  categorySlug: string;
  basePrice: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  thumbnail?: string | null;
}

@Injectable()
export class SearchService implements OnModuleInit {
  private readonly logger = new Logger(SearchService.name);
  private client: MeiliSearch | null = null;
  private readonly indexName = "products";

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    const host = process.env.MEILISEARCH_HOST || "http://localhost:7700";
    const apiKey = process.env.MEILISEARCH_MASTER_KEY || "masterKey";

    try {
      this.client = new MeiliSearch({ host, apiKey });
      const health = await this.client.isHealthy();

      if (health) {
        this.logger.log(`✅ Connected to Meilisearch engine at ${host}`);
        await this.configureIndex();
      } else {
        this.logger.warn("Meilisearch reported unhealthy status. Fallback to SQL ILIKE search.");
      }
    } catch (err: any) {
      this.logger.warn(
        `Meilisearch connection error: ${err.message}. SQL ILIKE search fallback active.`,
      );
    }
  }

  private async configureIndex() {
    if (!this.client) return;
    try {
      const index = this.client.index(this.indexName);
      await index.updateSettings({
        searchableAttributes: [
          "title",
          "subtitle",
          "brandName",
          "categoryName",
          "tags",
          "description",
        ],
        filterableAttributes: [
          "brandSlug",
          "categorySlug",
          "basePrice",
          "rating",
        ],
        sortableAttributes: ["basePrice", "rating"],
        rankingRules: [
          "words",
          "typo",
          "proximity",
          "attribute",
          "sort",
          "exactness",
        ],
      });
    } catch (error: any) {
      this.logger.warn(`Failed to configure Meilisearch index: ${error.message}`);
    }
  }

  /**
   * Synchronizes a single product into the search index
   */
  async syncProduct(productId: string) {
    if (!this.client) return;

    try {
      const p = await this.prisma.product.findUnique({
        where: { id: productId },
        include: {
          brand: true,
          category: true,
          variants: { take: 1, orderBy: { price: "asc" } },
        },
      });

      if (!p || !p.isPublished) return;

      const doc: SearchProductDocument = {
        id: p.id,
        title: p.title,
        slug: p.slug,
        subtitle: p.subtitle,
        description: p.description,
        brandName: p.brand.name,
        brandSlug: p.brand.slug,
        categoryName: p.category.name,
        categorySlug: p.category.slug,
        basePrice: p.basePrice,
        rating: p.rating,
        reviewCount: p.reviewCount,
        tags: p.tags,
        thumbnail: p.variants[0]?.images[0] || null,
      };

      await this.client.index(this.indexName).addDocuments([doc]);
    } catch (error: any) {
      this.logger.warn(`Meilisearch single product sync error: ${error.message}`);
    }
  }

  /**
   * Typo-tolerant instant search with PostgreSQL fallback
   */
  async search(query: string, options: { category?: string; brand?: string; limit?: number } = {}) {
    const limit = options.limit || 20;

    // Attempt Meilisearch fast query
    if (this.client) {
      try {
        const filters: string[] = [];
        if (options.category) filters.push(`categorySlug = "${options.category}"`);
        if (options.brand) filters.push(`brandSlug = "${options.brand}"`);

        const result = await this.client.index(this.indexName).search(query, {
          limit,
          filter: filters.length > 0 ? filters.join(" AND ") : undefined,
        });

        return {
          hits: result.hits,
          total: result.estimatedTotalHits || result.hits.length,
          source: "meilisearch",
        };
      } catch (err: any) {
        this.logger.warn(`Meilisearch search error: ${err.message}. Using SQL search fallback.`);
      }
    }

    // High-performance PostgreSQL ILIKE fallback
    const where: any = {
      isPublished: true,
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { subtitle: { contains: query, mode: "insensitive" } },
        { description: { contains: query, mode: "insensitive" } },
        { tags: { hasSome: [query.toLowerCase()] } },
        { brand: { name: { contains: query, mode: "insensitive" } } },
      ],
    };

    if (options.category) {
      where.category = { slug: options.category };
    }
    if (options.brand) {
      where.brand = { slug: options.brand };
    }

    const [total, products] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        take: limit,
        include: {
          brand: true,
          category: true,
          variants: { take: 1, orderBy: { price: "asc" } },
        },
      }),
    ]);

    const hits = products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      subtitle: p.subtitle,
      brandName: p.brand.name,
      brandSlug: p.brand.slug,
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      basePrice: p.basePrice,
      rating: p.rating,
      reviewCount: p.reviewCount,
      thumbnail: p.variants[0]?.images[0] || null,
    }));

    return {
      hits,
      total,
      source: "postgres",
    };
  }

  /**
   * Fast autocomplete suggestions for search bar
   */
  async getSuggestions(query: string, limit = 5) {
    if (!query || query.trim().length === 0) return [];

    const products = await this.prisma.product.findMany({
      where: {
        isPublished: true,
        OR: [
          { title: { contains: query, mode: "insensitive" } },
          { brand: { name: { contains: query, mode: "insensitive" } } },
        ],
      },
      take: limit,
      select: {
        id: true,
        title: true,
        slug: true,
        basePrice: true,
        brand: { select: { name: true } },
        variants: {
          take: 1,
          select: { images: true },
        },
      },
    });

    return products.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      basePrice: p.basePrice,
      brand: p.brand.name,
      thumbnail: p.variants[0]?.images[0] || null,
    }));
  }
}
