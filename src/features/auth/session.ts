import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const SCRYPT_COST = 16_384;
const SCRYPT_BLOCK_SIZE = 8;
const SCRYPT_PARALLELIZATION = 1;
const HASH_BYTES = 64;

type SessionRole = "ADMIN" | "SALES_REP";
type SessionPayload = { sub: string; role: SessionRole; exp: number; sv: number };

function derivePasswordHash(password: string, salt: Buffer, length: number, cost: number, blockSize: number, parallelization: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, length, { N: cost, r: blockSize, p: parallelization }, (error, derivedKey) => {
      if (error) reject(error);
      else resolve(derivedKey);
    });
  });
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value, "utf8").digest("base64url");
}

export async function hashPassword(password: string): Promise<string> {
  if (password.length < 12) throw new Error("Password must be at least 12 characters long");
  const salt = randomBytes(16);
  const hash = await derivePasswordHash(password, salt, HASH_BYTES, SCRYPT_COST, SCRYPT_BLOCK_SIZE, SCRYPT_PARALLELIZATION);
  return [
    "scrypt",
    SCRYPT_COST,
    SCRYPT_BLOCK_SIZE,
    SCRYPT_PARALLELIZATION,
    salt.toString("base64url"),
    Buffer.from(hash).toString("base64url"),
  ].join("$");
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, cost, blockSize, parallelization, saltEncoded, hashEncoded, ...extra] = storedHash.split("$");
  if (
    algorithm !== "scrypt" ||
    extra.length > 0 ||
    !cost ||
    !blockSize ||
    !parallelization ||
    !saltEncoded ||
    !hashEncoded
  ) return false;

  try {
    const expectedHash = Buffer.from(hashEncoded, "base64url");
    const actualHash = await derivePasswordHash(
      password,
      Buffer.from(saltEncoded, "base64url"),
      expectedHash.length,
      Number(cost),
      Number(blockSize),
      Number(parallelization),
    );
    return expectedHash.length === actualHash.length && timingSafeEqual(expectedHash, actualHash);
  } catch {
    return false;
  }
}

export function createSessionToken(
  user: { id: string; role: SessionRole; sessionVersion?: number },
  secret: string,
  now = Date.now(),
): string {
  const payload = Buffer.from(JSON.stringify({ sub: user.id, role: user.role, exp: now + SESSION_TTL_MS, sv: user.sessionVersion ?? 1 })).toString("base64url");
  return `v1.${payload}.${sign(`v1.${payload}`, secret)}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
  now = Date.now(),
): { id: string; role: SessionRole; sessionVersion: number } | null {
  const [version, payloadEncoded, signature, ...extra] = token.split(".");
  if (version !== "v1" || !payloadEncoded || !signature || extra.length > 0) return null;

  const expectedSignature = sign(`${version}.${payloadEncoded}`, secret);
  const signatureBuffer = Buffer.from(signature, "base64url");
  const expectedBuffer = Buffer.from(expectedSignature, "base64url");
  if (signatureBuffer.length !== expectedBuffer.length || !timingSafeEqual(signatureBuffer, expectedBuffer)) return null;

  try {
    const payload = JSON.parse(Buffer.from(payloadEncoded, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.sub || !["ADMIN", "SALES_REP"].includes(payload.role) || !Number.isFinite(payload.exp) || payload.exp <= now || !Number.isInteger(payload.sv) || payload.sv < 1) {
      return null;
    }
    return { id: payload.sub, role: payload.role, sessionVersion: payload.sv };
  } catch {
    return null;
  }
}
