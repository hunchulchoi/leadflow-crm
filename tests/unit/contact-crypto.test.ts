import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  decryptContact,
  encryptContact,
  hashPhone,
  normalizePhone,
  protectPhone,
  requireContactKeys,
} from "@/lib/crypto/contact-crypto";

const encryptionKey = randomBytes(32).toString("base64");
const hashKey = randomBytes(32).toString("base64");

describe("contact crypto", () => {
  it("encrypts an email with AES-GCM and decrypts it without retaining plaintext", () => {
    const plaintext = "hong@example.com";
    const ciphertext = encryptContact(plaintext, encryptionKey);

    expect(ciphertext).not.toContain(plaintext);
    expect(ciphertext).toMatch(/^v1:[^:]+:[^:]+:[^:]+$/);
    expect(decryptContact(ciphertext, encryptionKey)).toBe(plaintext);
  });

  it("generates different ciphertext for the same phone because each record uses a unique IV", () => {
    const first = encryptContact("01012345678", encryptionKey);
    const second = encryptContact("01012345678", encryptionKey);

    expect(first).not.toBe(second);
    expect(decryptContact(first, encryptionKey)).toBe("01012345678");
  });

  it("normalizes phone numbers and generates a stable keyed search hash", () => {
    expect(normalizePhone("010-1234-5678")).toBe("01012345678");
    expect(hashPhone("010-1234-5678", hashKey)).toBe(hashPhone("01012345678", hashKey));
    expect(hashPhone("01012345678", hashKey)).not.toBe(hashPhone("01012345679", hashKey));
  });

  it("rejects malformed ciphertext and an invalid encryption key", () => {
    expect(() => decryptContact("plain-phone", encryptionKey)).toThrow("Invalid encrypted contact format");
    expect(() => encryptContact("01012345678", "too-short")).toThrow("32-byte base64 key");
  });

  it("requires separate encryption and hash keys before contact storage", () => {
    expect(() => requireContactKeys({})).toThrow("CONTACT_ENCRYPTION_KEY");

    const protectedPhone = protectPhone("010-1234-5678", { encryptionKey, hashKey });
    expect(decryptContact(protectedPhone.encryptedPhone, encryptionKey)).toBe("01012345678");
    expect(protectedPhone.phoneHash).toBe(hashPhone("01012345678", hashKey));
  });
});
