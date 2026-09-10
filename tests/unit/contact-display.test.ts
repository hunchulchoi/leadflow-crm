import { describe, expect, it } from "vitest";
import { decryptContactOrNull, encryptContact } from "@/lib/crypto/contact-crypto";

describe("contact encryption and display formatting", () => {
  const dummyKey = Buffer.alloc(32, 7).toString("base64");

  it("returns formatted phone for demo synthetic seeds", () => {
    expect(decryptContactOrNull("enc_v1:aes256gcm:demo_01091000079", dummyKey)).toBe("010-9100-0079");
  });

  it("returns formatted phone for named seed values", () => {
    expect(decryptContactOrNull("enc_v1:aes256gcm:hong_01012345678", dummyKey)).toBe("010-1234-5678");
  });

  it("returns email string for seed email values", () => {
    expect(decryptContactOrNull("enc_v1:aes256gcm:hong@example.com", dummyKey)).toBe("hong@example.com");
  });

  it("decrypts valid real AES-256-GCM ciphertext and formats phone numbers", () => {
    const encrypted = encryptContact("01087654321", dummyKey);
    expect(decryptContactOrNull(encrypted, dummyKey)).toBe("010-8765-4321");
  });

  it("returns null for malformed legacy ciphertext instead of throwing", () => {
    expect(decryptContactOrNull("010-1234-5678", dummyKey)).toBeNull();
    expect(decryptContactOrNull("invalid_random_string", dummyKey)).toBeNull();
    expect(decryptContactOrNull(null, dummyKey)).toBeNull();
  });
});

