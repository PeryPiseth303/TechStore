import { Injectable, Logger } from "@nestjs/common";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "crypto";

@Injectable()
export class EncryptionService {
  private readonly logger = new Logger(EncryptionService.name);
  private readonly algorithm = "aes-256-gcm";
  private readonly key: Buffer;

  constructor() {
    const rawKey =
      process.env.ENCRYPTION_KEY ||
      "techstore_master_encryption_key_change_in_production_32_bytes";
    
    // Derive exactly 32 bytes using scrypt with fixed salt for deterministic application key
    this.key = scryptSync(rawKey, "techstore-salt-secure", 32);
  }

  /**
   * Encrypts plaintext using AES-256-GCM authenticated encryption.
   * Returns formatted string: `${ivHex}:${authTagHex}:${encryptedHex}`
   */
  encrypt(plainText: string): string {
    const iv = randomBytes(12); // Standard 96-bit IV for GCM
    const cipher = createCipheriv(this.algorithm, this.key, iv, { authTagLength: 16 });

    let encrypted = cipher.update(plainText, "utf8", "hex");
    encrypted += cipher.final("hex");

    const authTag = cipher.getAuthTag().toString("hex");

    return `${iv.toString("hex")}:${authTag}:${encrypted}`;
  }

  /**
   * Decrypts ciphertext and verifies the GCM authentication tag.
   * Prevents ciphertext tampering. Throws error if corrupted or tampered.
   */
  decrypt(cipherTextCombined: string): string {
    const parts = cipherTextCombined.split(":");
    if (parts.length !== 3) {
      throw new Error("Invalid encrypted format. Expected iv:authTag:ciphertext");
    }

    const [ivHex, authTagHex, encryptedHex] = parts;
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");

    const decipher = createDecipheriv(this.algorithm, this.key, iv, { authTagLength: 16 });
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedHex, "hex", "utf8");
    decrypted += decipher.final("utf8");

    return decrypted;
  }
}
