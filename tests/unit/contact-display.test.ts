import { describe, expect, it } from "vitest";
import { decryptContactOrNull } from "@/lib/crypto/contact-crypto";

describe("legacy contact encryption", () => {
  it("returns null for malformed legacy ciphertext instead of throwing", () => {
    expect(decryptContactOrNull("010-1234-5678", Buffer.alloc(32).toString("base64"))).toBeNull();
  });
});
