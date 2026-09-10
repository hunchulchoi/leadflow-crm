import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  randomBytes,
} from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;

function decodeKey(encodedKey: string): Buffer {
  const key = Buffer.from(encodedKey, "base64");
  if (key.length !== 32) {
    throw new Error("Contact encryption requires a 32-byte base64 key");
  }
  return key;
}

export function normalizePhone(phone: string): string {
  const normalized = phone.replace(/\D/g, "");
  if (normalized.length < 8 || normalized.length > 15) {
    throw new Error("Phone number must contain 8 to 15 digits");
  }
  return normalized;
}

export function hashPhone(phone: string, hashKey: string): string {
  const normalized = normalizePhone(phone);
  const key = decodeKey(hashKey);
  return createHmac("sha256", key).update(normalized, "utf8").digest("base64url");
}

export function protectPhone(
  phone: string,
  keys: { encryptionKey: string; hashKey: string },
): { encryptedPhone: string; phoneHash: string } {
  const normalized = normalizePhone(phone);
  return {
    encryptedPhone: encryptContact(normalized, keys.encryptionKey),
    phoneHash: hashPhone(normalized, keys.hashKey),
  };
}

export function requireContactKeys(source: Record<string, string | undefined> = process.env): {
  encryptionKey: string;
  hashKey: string;
} {
  const encryptionKey = source.CONTACT_ENCRYPTION_KEY;
  const hashKey = source.CONTACT_HASH_KEY;
  if (!encryptionKey || !hashKey) {
    throw new Error("CONTACT_ENCRYPTION_KEY and CONTACT_HASH_KEY are required for contact storage");
  }
  decodeKey(encryptionKey);
  decodeKey(hashKey);
  return { encryptionKey, hashKey };
}

export function encryptContact(plaintext: string, encryptionKey: string): string {
  const key = decodeKey(encryptionKey);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();

  return `v1:${iv.toString("base64url")}:${tag.toString("base64url")}:${encrypted.toString("base64url")}`;
}

export function decryptContact(ciphertext: string, encryptionKey: string): string {
  const [version, ivEncoded, tagEncoded, payloadEncoded, ...remainder] = ciphertext.split(":");
  if (version !== "v1" || !ivEncoded || !tagEncoded || !payloadEncoded || remainder.length > 0) {
    throw new Error("Invalid encrypted contact format");
  }

  try {
    const key = decodeKey(encryptionKey);
    const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(ivEncoded, "base64url"));
    decipher.setAuthTag(Buffer.from(tagEncoded, "base64url"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(payloadEncoded, "base64url")),
      decipher.final(),
    ]);
    return plaintext.toString("utf8");
  } catch {
    throw new Error("Unable to decrypt contact");
  }
}

export function decryptContactOrNull(ciphertext: string | null | undefined, encryptionKey: string): string | null {
  if (!ciphertext) return null;
  try { return decryptContact(ciphertext, encryptionKey); }
  catch { return null; }
}
