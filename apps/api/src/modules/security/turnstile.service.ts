import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class TurnstileService {
  private readonly logger = new Logger(TurnstileService.name);
  private readonly secretKey: string | undefined;

  constructor() {
    this.secretKey = process.env.TURNSTILE_SECRET_KEY;
  }

  /**
   * Verifies Cloudflare Turnstile token via siteverify API
   */
  async verifyToken(token?: string, ipAddress?: string): Promise<boolean> {
    // If running in development without a configured Turnstile secret or dummy key, bypass
    if (
      process.env.NODE_ENV === "development" ||
      !this.secretKey ||
      this.secretKey.includes("Mock")
    ) {
      return true;
    }

    if (!token) {
      this.logger.warn("Turnstile verification failed: missing token");
      return false;
    }

    try {
      const formData = new URLSearchParams();
      formData.append("secret", this.secretKey);
      formData.append("response", token);
      if (ipAddress) {
        formData.append("remoteip", ipAddress);
      }

      const response = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          body: formData,
        },
      );

      const outcome = (await response.json()) as { success: boolean };
      return outcome.success;
    } catch (error: any) {
      this.logger.error(`Turnstile verification network error: ${error.message}`);
      return false;
    }
  }
}
