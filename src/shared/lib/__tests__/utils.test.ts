import { describe, it, expect } from "vitest";
import { cn, formatDopamine } from "@/shared/lib/utils";

describe("cn", () => {
  it("중복 Tailwind 클래스 병합", () => {
    expect(cn("px-4", "px-2")).toBe("px-2");
  });

  it("조건부 클래스 처리", () => {
    expect(cn("text-sm", false && "text-lg")).toBe("text-sm");
  });

  it("빈 입력 처리", () => {
    expect(cn()).toBe("");
  });
});

describe("formatDopamine", () => {
  it("양수: +1,000 형태 반환", () => {
    expect(formatDopamine(1000)).toBe("+1,000");
  });

  it("음수: -500 형태 반환", () => {
    expect(formatDopamine(-500)).toBe("-500");
  });

  it("0: 부호 없이 0 반환", () => {
    expect(formatDopamine(0)).toBe("0");
  });

  it("큰 숫자: 천 단위 구분자 포함", () => {
    expect(formatDopamine(1000000)).toBe("+1,000,000");
  });

  it("음수 큰 숫자: 천 단위 구분자 포함", () => {
    expect(formatDopamine(-50000)).toBe("-50,000");
  });
});
