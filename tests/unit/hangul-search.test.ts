import { describe, expect, it } from "vitest";

import {
  buildHangulSearchDocument,
  normalizeHangulSearchQuery,
} from "@/features/leads/search/hangul-search";

describe("한글 리드 검색 정규화", () => {
  it("완성형 검색어와 검색 문서를 공백·대소문자 차이 없이 비교한다", () => {
    const document = buildHangulSearchDocument(" 그랜저 GN7 ");

    expect(document.normalized).toBe("그랜저 gn7");
    expect(document.choseong).toBe("ㄱㄹㅈ gn7");
    expect(normalizeHangulSearchQuery("랜저")).toEqual({
      kind: "text",
      value: "랜저",
    });
  });

  it("초성 검색어 ㄱㄹㅈ를 초성 전용 검색으로 분류한다", () => {
    expect(normalizeHangulSearchQuery(" ㄱㄹㅈ ")).toEqual({
      kind: "choseong",
      value: "ㄱㄹㅈ",
    });
  });

  it("전화번호는 부분 검색 문서로 만들지 않는다", () => {
    expect(normalizeHangulSearchQuery("010-1234-5678")).toEqual({
      kind: "phone",
      value: "01012345678",
    });
  });
});
