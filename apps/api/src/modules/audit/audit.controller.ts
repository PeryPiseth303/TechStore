import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { UserRole } from "@prisma/client";
import { AuditService } from "./audit.service";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";

@ApiTags("Security Audit Logs (Super Admin)")
@ApiBearerAuth("access-token")
@Controller("audit-logs")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @ApiOperation({ summary: "Retrieve immutable audit logs (Super Admin Only)" })
  @ApiResponse({ status: 200, description: "Paginated audit logs list" })
  async getLogs(
    @Query("page") page?: number,
    @Query("limit") limit?: number,
    @Query("action") action?: string,
    @Query("resource") resource?: string,
    @Query("actorId") actorId?: string,
  ) {
    return this.auditService.getLogs({
      page,
      limit,
      action,
      resource,
      actorId,
    });
  }
}
