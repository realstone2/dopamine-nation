import { describe, it, expect } from "vitest";
import { getTeaseMent, getTeaseEmoji } from "../ments";

const WIN_MENTS = [
  "도파민 빌런",
  "주변인 지갑 파괴자",
  "꽁짜 도파민 주입기",
  "이 스테이션의 상어",
  "도파민 왕좌의 주인",
];

const LOSS_MENTS = [
  "이 스테이션의 공인 호구",
  "ATM 그 자체",
  "운이 없는 쓰레기",
  "도파민 기부 천사",
  "바닥을 뚫고 지하실로",
];

describe("getTeaseMent", () => {
  it("양수 수지: 이득 구간 멘트 반환", () => {
    const ment = getTeaseMent(100);
    expect(WIN_MENTS).toContain(ment);
  });

  it("음수 수지: 손실 구간 멘트 반환", () => {
    const ment = getTeaseMent(-100);
    expect(LOSS_MENTS).toContain(ment);
  });

  it("0 수지: '균형의 신' 반환", () => {
    expect(getTeaseMent(0)).toBe("균형의 신");
  });

  it("동일 입력 → 동일 출력 (결정적)", () => {
    const a = getTeaseMent(500);
    const b = getTeaseMent(500);
    expect(a).toBe(b);
  });
});

describe("getTeaseEmoji", () => {
  it("양수: 이모지 반환", () => {
    const emoji = getTeaseEmoji(100);
    expect(typeof emoji).toBe("string");
    expect(emoji.length).toBeGreaterThan(0);
  });

  it("음수: 이모지 반환", () => {
    const emoji = getTeaseEmoji(-100);
    expect(typeof emoji).toBe("string");
    expect(emoji.length).toBeGreaterThan(0);
  });

  it("0: 이모지 반환", () => {
    const emoji = getTeaseEmoji(0);
    expect(typeof emoji).toBe("string");
    expect(emoji.length).toBeGreaterThan(0);
  });
});

describe("getTeaseMent 추가 검증", () => {
  it("반환된 멘트가 손실 구간 멘트 목록에 포함됨", () => {
    for (let v = -1; v >= -100; v--) {
      expect(LOSS_MENTS).toContain(getTeaseMent(v));
    }
  });

  it("반환된 멘트가 이득 구간 멘트 목록에 포함됨", () => {
    for (let v = 1; v <= 100; v++) {
      expect(WIN_MENTS).toContain(getTeaseMent(v));
    }
  });

  it("매우 큰 양수에서도 정상 동작", () => {
    expect(typeof getTeaseMent(999999)).toBe("string");
    expect(getTeaseMent(999999).length).toBeGreaterThan(0);
  });

  it("매우 큰 음수에서도 정상 동작", () => {
    expect(typeof getTeaseMent(-999999)).toBe("string");
    expect(getTeaseMent(-999999).length).toBeGreaterThan(0);
  });
});
