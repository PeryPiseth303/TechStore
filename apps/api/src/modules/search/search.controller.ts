import { Controller, Get, Query } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { SearchService } from "./search.service";
import { Public } from "../../common/decorators/public.decorator";

@ApiTags("Search Engine")
@Controller("search")
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: "Instant typo-tolerant product search" })
  @ApiResponse({ status: 200, description: "Matching products" })
  async search(
    @Query("q") query: string,
    @Query("category") category?: string,
    @Query("brand") brand?: string,
    @Query("limit") limit?: number,
  ) {
    return this.searchService.search(query || "", {
      category,
      brand,
      limit: limit ? Number(limit) : 20,
    });
  }

  @Public()
  @Get("suggestions")
  @ApiOperation({ summary: "Autocomplete product suggestions" })
  @ApiResponse({ status: 200, description: "Autocomplete suggestions list" })
  async getSuggestions(
    @Query("q") query: string,
    @Query("limit") limit?: number,
  ) {
    return this.searchService.getSuggestions(
      query || "",
      limit ? Number(limit) : 5,
    );
  }
}
