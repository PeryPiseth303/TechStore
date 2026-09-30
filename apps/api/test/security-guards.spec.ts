import { describe, it, expect, vi } from "vitest";
import { RolesGuard } from "../src/common/guards/roles.guard";
import { Reflector } from "@nestjs/core";
import { ExecutionContext, ForbiddenException } from "@nestjs/common";
import { UserRole } from "@prisma/client";

describe("Security Architecture - RBAC RolesGuard & ASVS Level 2 Access Control", () => {
  let rolesGuard: RolesGuard;
  let reflector: Reflector;

  const createMockContext = (user: any): ExecutionContext => {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user,
        }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as unknown as ExecutionContext;
  };

  it("should allow access when no roles are required on route", () => {
    reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(null),
    } as unknown as Reflector;
    rolesGuard = new RolesGuard(reflector);

    const context = createMockContext({ role: UserRole.CUSTOMER });
    expect(rolesGuard.canActivate(context)).toBe(true);
  });

  it("should grant access when user possesses one of the required roles", () => {
    reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserRole.SUPER_ADMIN, UserRole.MANAGER]),
    } as unknown as Reflector;
    rolesGuard = new RolesGuard(reflector);

    const context = createMockContext({ id: "admin-1", role: UserRole.SUPER_ADMIN });
    expect(rolesGuard.canActivate(context)).toBe(true);
  });

  it("should throw ForbiddenException when user role is insufficient", () => {
    reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserRole.SUPER_ADMIN]),
    } as unknown as Reflector;
    rolesGuard = new RolesGuard(reflector);

    // Customer or Support attempting to access Super Admin route
    const customerContext = createMockContext({ id: "cust-1", role: UserRole.CUSTOMER });
    expect(() => rolesGuard.canActivate(customerContext)).toThrow(ForbiddenException);

    const supportContext = createMockContext({ id: "supp-1", role: UserRole.SUPPORT });
    expect(() => rolesGuard.canActivate(supportContext)).toThrow(ForbiddenException);
  });

  it("should throw ForbiddenException if user is missing on context", () => {
    reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserRole.MANAGER]),
    } as unknown as Reflector;
    rolesGuard = new RolesGuard(reflector);

    const unauthContext = createMockContext(null);
    expect(() => rolesGuard.canActivate(unauthContext)).toThrow(ForbiddenException);
  });
});
