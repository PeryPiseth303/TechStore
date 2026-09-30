import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  UseGuards,
  UnauthorizedException,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiCookieAuth,
} from "@nestjs/swagger";
import { FastifyRequest, FastifyReply } from "fastify";
import { AuthService } from "./auth.service";
import { RegisterDto } from "./dto/register.dto";
import { LoginDto } from "./dto/login.dto";
import { TwoFactorVerifyDto, TwoFactorDisableDto } from "./dto/two-factor.dto";
import { Public } from "../../common/decorators/public.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { TurnstileGuard } from "../../common/guards/turnstile.guard";

const REFRESH_COOKIE_NAME = "refreshToken";

@ApiTags("Authentication & Identity")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  private setRefreshTokenCookie(res: FastifyReply, token: string) {
    const isProduction = process.env.NODE_ENV === "production";
    res.setCookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      path: "/api/v1/auth",
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    });
  }

  private clearRefreshTokenCookie(res: FastifyReply) {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      path: "/api/v1/auth",
    });
  }

  @Public()
  @UseGuards(TurnstileGuard)
  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Register new customer account" })
  @ApiResponse({ status: 201, description: "Account created and session initialized" })
  async register(
    @Body() dto: RegisterDto,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const ipAddress = req.ip || "127.0.0.1";
    const userAgent = req.headers["user-agent"];

    const result = await this.authService.register(dto, ipAddress, userAgent);
    this.setRefreshTokenCookie(res, result.tokens.refreshToken);

    return {
      user: result.user,
      accessToken: result.tokens.accessToken,
      expiresIn: result.tokens.expiresIn,
    };
  }

  @Public()
  @UseGuards(TurnstileGuard)
  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Authenticate with password and optional/mandatory 2FA" })
  @ApiResponse({ status: 200, description: "Login successful or 2FA required" })
  async login(
    @Body() dto: LoginDto,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const ipAddress = req.ip || "127.0.0.1";
    const userAgent = req.headers["user-agent"];

    const result = await this.authService.login(dto, ipAddress, userAgent);

    if (result.requiresTwoFactor) {
      return {
        requiresTwoFactor: true,
        requires2FA: true,
        user: result.user,
      };
    }

    if (result.tokens) {
      this.setRefreshTokenCookie(res, result.tokens.refreshToken);
      return {
        requiresTwoFactor: false,
        requires2FA: false,
        user: result.user,
        accessToken: result.tokens.accessToken,
        expiresIn: result.tokens.expiresIn,
      };
    }

    return result;
  }

  @Public()
  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Rotate refresh token and obtain new access token" })
  @ApiCookieAuth(REFRESH_COOKIE_NAME)
  @ApiResponse({ status: 200, description: "Tokens rotated successfully" })
  async refresh(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ) {
    const rawRefreshToken = req.cookies[REFRESH_COOKIE_NAME];

    if (!rawRefreshToken) {
      throw new UnauthorizedException("Missing refresh token cookie");
    }

    const ipAddress = req.ip || "127.0.0.1";
    const userAgent = req.headers["user-agent"];

    const newTokens = await this.authService.rotateRefreshToken(
      rawRefreshToken,
      ipAddress,
      userAgent,
    );

    this.setRefreshTokenCookie(res, newTokens.refreshToken);

    return {
      accessToken: newTokens.accessToken,
      expiresIn: newTokens.expiresIn,
    };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Log out current session and revoke refresh token" })
  async logout(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
    @CurrentUser("sub") userId: string,
  ) {
    const rawRefreshToken = req.cookies[REFRESH_COOKIE_NAME] || "";
    await this.authService.logout(rawRefreshToken, userId);
    this.clearRefreshTokenCookie(res);

    return { success: true, message: "Logged out successfully" };
  }

  @Post("logout-everywhere")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Invalidate all active sessions across all devices" })
  async logoutEverywhere(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
    @CurrentUser("sub") userId: string,
  ) {
    const ipAddress = req.ip || "127.0.0.1";
    const userAgent = req.headers["user-agent"];

    await this.authService.logoutEverywhere(userId, ipAddress, userAgent);
    this.clearRefreshTokenCookie(res);

    return { success: true, message: "All sessions have been revoked" };
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Get current authenticated user profile" })
  async getMe(@CurrentUser("sub") userId: string) {
    return this.authService.getMe(userId);
  }

  @Post("2fa/generate")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Generate TOTP secret and QR code for 2FA activation" })
  async generateTwoFactor(@CurrentUser("sub") userId: string) {
    return this.authService.generateTwoFactorSecret(userId);
  }

  @Post("2fa/verify")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Confirm and enable Two-Factor Authentication" })
  async verifyTwoFactor(
    @CurrentUser("sub") userId: string,
    @Body() dto: TwoFactorVerifyDto,
  ) {
    if (!dto.secret) {
      throw new UnauthorizedException("Setup secret must be provided during activation");
    }
    return this.authService.verifyAndEnableTwoFactor(userId, dto.code, dto.secret);
  }

  @Post("2fa/disable")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth("access-token")
  @ApiOperation({ summary: "Disable Two-Factor Authentication" })
  async disableTwoFactor(
    @CurrentUser("sub") userId: string,
    @Body() dto: TwoFactorDisableDto,
  ) {
    return this.authService.disableTwoFactor(userId, dto.code);
  }
}
