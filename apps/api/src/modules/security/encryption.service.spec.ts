import { describe, it, expect, beforeEach } from "vitest";
import { EncryptionService } from "./encryption.service";

describe("EncryptionService (AES-256-GCM)", () => {
  let encryptionService: EncryptionService;

  beforeEach(() => {
    encryptionService = new EncryptionService();
  });

  it("should encrypt and decrypt plaintext reliably", () => {
    const secret = "Highly sensitive TOTP seed: JBSWY3DPEHPK3PXP";
    const encrypted = encryptionService.encrypt(secret);

    expect(encrypted).toBeDefined();
    expect(encrypted).not.toBe(secret);
    expect(encrypted.split(":")).toHaveLength(3); // iv:authTag:ciphertext

    const decrypted = encryptionService.decrypt(encrypted);
    expect(decrypted).toBe(secret);
  });

  it("should produce different ciphertexts for the same plaintext due to random IV", () => {
    const text = "constant_secret_string";
    const enc1 = encryptionService.encrypt(text);
    const enc2 = encryptionService.encrypt(text);

    expect(enc1).not.toBe(enc2);
    expect(encryptionService.decrypt(enc1)).toBe(text);
    expect(encryptionService.decrypt(enc2)).toBe(text);
  });

  it("should detect ciphertext tampering and throw an authentication error", () => {
    const text = "confidential_credit_record";
    const encrypted = encryptionService.encrypt(text);
    const [iv, authTag, ciphertext] = encrypted.split(":");

    // Flip bits in ciphertext
    const tamperedCipher =
      ciphertext.slice(0, -2) + (ciphertext.endsWith("0") ? "1" : "0");
    const tamperedPayload = `${iv}:${authTag}:${tamperedCipher}`;

    expect(() => encryptionService.decrypt(tamperedPayload)).toThrow();
  });

  it("should detect authentication tag tampering and throw error", () => {
    const text = "confidential_credit_record";
    const encrypted = encryptionService.encrypt(text);
    const [iv, authTag, ciphertext] = encrypted.split(":");

    // Tampered auth tag preserving exact 32 characters
    const tamperedTag = (authTag[0] === "a" ? "b" : "a") + authTag.slice(1);
    const tamperedPayload = `${iv}:${tamperedTag}:${ciphertext}`;

    expect(() => encryptionService.decrypt(tamperedPayload)).toThrow();
  });

  it("should throw error on invalid ciphertext format", () => {
    expect(() => encryptionService.decrypt("invalid-string-without-colons")).toThrow(
      "Invalid encrypted format. Expected iv:authTag:ciphertext",
    );
  });
});
