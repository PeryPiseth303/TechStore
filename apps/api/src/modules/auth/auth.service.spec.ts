import { describe, it, expect, vi, beforeEach } from "vitest";
import { AuthService } from "./auth.service";
import { UnauthorizedException, ConflictException } from "@nestjs/common";
import { UserRole } from "@prisma/client";
import * as argon2 from "argon2";

describe("AuthService - ASVS Level 2 Authentication & Token Rotation", () => {
  let authService: AuthService;
  let mockPrisma: any;
  let mockJwtService: any;
  let mockEncryptionService: any;
  let mockAuditService: any;

  beforeEach(() => {
    mockPrisma = {
      user: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
      },
      refreshToken: {
        findUnique: vi.fn(),
        create: vi.fn(),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
      $transaction: vi.fn(),
    };

    mockJwtService = {
      signAsync: vi.fn().mockResolvedValue("mocked_jwt_access_token_15m"),
      verifyAsync: vi.fn(),
    };

    mockEncryptionService = {
      encrypt: vi.fn((val) => `enc:${val}`),
      decrypt: vi.fn((val) => val.replace("enc:", "")),
    };

    mockAuditService = {
      log: vi.fn().mockResolvedValue(undefined),
    };

    authService = new AuthService(
      mockPrisma as any,
      mockJwtService as any,
      mockEncryptionService as any,
      mockAuditService as any,
    );
  });

  describe("register", () => {
    it("should throw ConflictException if email already registered", async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ id: "user-1", email: "alice@example.com" });

      await expect(
        authService.register(
          { email: "alice@example.com", password: "SecurePassword123!", name: "Alice" },
          "127.0.0.1",
        ),
      ).rejects.toThrow(ConflictException);
    });

    it("should hash password with Argon2id and issue tokens on registration", async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockImplementation(({ data }: any) => ({
        id: "user-new-1",
        ...data,
      }));
      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await authService.register(
        { email: "newuser@techstore.com", password: "SuperStrongPass2026!", name: "Bob" },
        "192.168.1.100",
      );

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe("newuser@techstore.com");
      expect((result.user as any).passwordHash).toBeUndefined(); // Stripped
      expect(result.tokens.accessToken).toBe("mocked_jwt_access_token_15m");
      expect(result.tokens.refreshToken).toBeDefined();

      // Verify Argon2id hash was stored
      const createCall = mockPrisma.user.create.mock.calls[0][0];
      const isValid = await argon2.verify(createCall.data.passwordHash, "SuperStrongPass2026!");
      expect(isValid).toBe(true);

      // Verify audit log
      expect(mockAuditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "USER_REGISTERED",
          actorEmail: "newuser@techstore.com",
        }),
      );
    });
  });

  describe("rotateRefreshToken (Token Family Reuse Detection)", () => {
    it("should throw UnauthorizedException if refresh token is not found", async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue(null);

      await expect(
        authService.rotateRefreshToken("non_existent_token", "127.0.0.1"),
      ).rejects.toThrow(UnauthorizedException);
    });

    it("should detect token reuse, revoke entire family, and throw UnauthorizedException", async () => {
      const compromisedFamily = "family-uuid-456";
      mockPrisma.refreshToken.findUnique.mockResolvedValue({
        id: "token-record-1",
        userId: "user-123",
        tokenFamily: compromisedFamily,
        isRevoked: true, // ALREADY REVOKED! Token reuse scenario
        expiresAt: new Date(Date.now() + 86400000),
        user: { id: "user-123", email: "victim@techstore.com", role: UserRole.CUSTOMER },
      });

      await expect(
        authService.rotateRefreshToken("already_used_token", "203.0.113.1"),
      ).rejects.toThrow("Security violation: Token reuse detected. Your session has been revoked.");

      // Verify entire family is revoked
      expect(mockPrisma.refreshToken.updateMany).toHaveBeenCalledWith({
        where: { tokenFamily: compromisedFamily },
        data: { isRevoked: true },
      });

      // Verify security alert logged
      expect(mockAuditService.log).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "REFRESH_TOKEN_REUSE_DETECTED",
          actorEmail: "victim@techstore.com",
        }),
      );
    });

    it("should reject expired refresh tokens", async () => {
      mockPrisma.refreshToken.findUnique.mockResolvedValue({
        id: "token-record-expired",
        userId: "user-123",
        tokenFamily: "family-789",
        isRevoked: false,
        expiresAt: new Date(Date.now() - 3600000), // Expired 1 hour ago
        user: { id: "user-123", email: "user@techstore.com", role: UserRole.CUSTOMER },
      });

      await expect(
        authService.rotateRefreshToken("expired_token", "127.0.0.1"),
      ).rejects.toThrow("Refresh token has expired");
    });

    it("should successfully rotate valid token and issue new pair within same family", async () => {
      const tokenFamily = "family-legit-999";
      mockPrisma.refreshToken.findUnique.mockResolvedValue({
        id: "token-valid-id",
        userId: "user-123",
        tokenFamily,
        isRevoked: false,
        expiresAt: new Date(Date.now() + 86400000), // Valid for 24h
        user: { id: "user-123", email: "user@techstore.com", role: UserRole.CUSTOMER },
      });

      mockPrisma.refreshToken.update.mockResolvedValue({});
      mockPrisma.refreshToken.create.mockResolvedValue({});

      const result = await authService.rotateRefreshToken("valid_current_token", "127.0.0.1");

      expect(result).toBeDefined();
      expect(result.accessToken).toBe("mocked_jwt_access_token_15m");
      expect(result.refreshToken).toBeDefined();
      expect(result.expiresIn).toBe(900);

      // Old token revoked
      expect(mockPrisma.refreshToken.update).toHaveBeenCalledWith({
        where: { id: "token-valid-id" },
        data: { isRevoked: true },
      });

      // New token created with same family
      expect(mockPrisma.refreshToken.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: "user-123",
            tokenFamily,
          }),
        }),
      );
    });
  });
});
