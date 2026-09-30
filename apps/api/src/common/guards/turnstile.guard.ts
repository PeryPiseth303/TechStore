import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from "@nestjs/common";
import { TurnstileService } from "../../modules/security/turnstile.service";

@Injectable()
export class TurnstileGuard implements CanActivate {
  constructor(private readonly turnstileService: TurnstileService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token =
      (request.headers["x-turnstile-token"] as string | undefined) ||
      request.body?.turnstileToken;
    const ipAddress = request.ip || request.headers["x-forwarded-for"] || "127.0.0.1";

    const isValid = await this.turnstileService.verifyToken(token, ipAddress);

    if (!isValid) {
      throw new ForbiddenException(
        "Security validation (CAPTCHA) failed. Please refresh and try again.",
      );
    }

    return true;
  }
}
