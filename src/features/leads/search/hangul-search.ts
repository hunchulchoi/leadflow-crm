import { getChoseong } from "es-hangul";

const CHOSEONG_ONLY = /^[ㄱ-ㅎ\s]+$/;
const PHONE_LIKE = /^[\d\s()+-]+$/;

function normalizeText(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
}

export function buildHangulSearchDocument(value: string): {
  normalized: string;
  choseong: string;
} {
  const normalized = normalizeText(value);

  return {
    normalized,
    choseong: getChoseong(normalized, { keepNonHangul: true }),
  };
}

export function normalizeHangulSearchQuery(value: string):
  | { kind: "text"; value: string }
  | { kind: "choseong"; value: string }
  | { kind: "phone"; value: string } {
  const normalized = normalizeText(value);

  if (PHONE_LIKE.test(normalized)) {
    return { kind: "phone", value: normalized.replace(/\D/g, "") };
  }

  if (CHOSEONG_ONLY.test(normalized)) {
    return { kind: "choseong", value: normalized.replace(/\s+/g, "") };
  }

  return { kind: "text", value: normalized };
}
