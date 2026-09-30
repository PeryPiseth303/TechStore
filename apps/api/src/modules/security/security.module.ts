import { Global, Module } from "@nestjs/common";
import { EncryptionService } from "./encryption.service";
import { RedisService } from "./redis.service";
import { TurnstileService } from "./turnstile.service";

@Global()
@Module({
  providers: [EncryptionService, RedisService, TurnstileService],
  exports: [EncryptionService, RedisService, TurnstileService],
})
export class SecurityModule {}
