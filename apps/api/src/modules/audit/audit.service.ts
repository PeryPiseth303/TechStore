import { Injectable, Logger } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface LogAuditDto {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  resource: string;
  resourceId?: string | null;
  ipAddress: string;
  userAgent?: string | null;
  details?: Record<string, unknown> | null;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * Records an immutable entry in the AuditLog table
   */
  async log(dto: LogAuditDto): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          actorId: dto.actorId,
          actorEmail: dto.actorEmail,
          action: dto.action,
          resource: dto.resource,
          resourceId: dto.resourceId,
          ipAddress: dto.ipAddress,
          userAgent: dto.userAgent,
          details: (dto.details as any) || undefined,
        },
      });
    } catch (error: any) {
      // Never let audit log failure crash the primary transaction, but log with high severity
      this.logger.error(`CRITICAL: Failed to write audit log entry: ${error.message}`, error.stack);
    }
  }

  /**
   * Super Admin pagination and filtering of immutable audit log entries
   */
  async getLogs(params: {
    page?: number;
    limit?: number;
    action?: string;
    resource?: string;
    actorId?: string;
  }) {
    const page = Math.max(1, params.page || 1);
    const limit = Math.min(100, Math.max(1, params.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (params.action) where.action = params.action;
    if (params.resource) where.resource = params.resource;
    if (params.actorId) where.actorId = params.actorId;

    const [total, items] = await Promise.all([
      this.prisma.auditLog.count({ where }),
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              name: true,
              role: true,
            },
          },
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      meta: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
}
