const WIN_MENTS = [
  "도파민 빌런",
  "주변인 지갑 파괴자",
  "꽁짜 도파민 주입기",
  "이 스테이션의 상어",
  "도파민 왕좌의 주인",
] as const;

const LOSS_MENTS = [
  "이 스테이션의 공인 호구",
  "ATM 그 자체",
  "운이 없는 쓰레기",
  "도파민 기부 천사",
  "바닥을 뚫고 지하실로",
] as const;

const ZERO_MENT = "균형의 신";

const WIN_EMOJI = "🦈";
const LOSS_EMOJI = "🕳️";
const ZERO_EMOJI = "⚖️";

/** 결정론적 멘트 선택: 절대값 기반 인덱스 매핑 */
export function getTeaseMent(balance: number): string {
  if (balance === 0) return ZERO_MENT;

  const ments = balance > 0 ? WIN_MENTS : LOSS_MENTS;
  const index = Math.abs(balance) % ments.length;
  return ments[index];
}

/** 결정론적 이모지 선택: 양수/음수/0 구간 */
export function getTeaseEmoji(balance: number): string {
  if (balance > 0) return WIN_EMOJI;
  if (balance < 0) return LOSS_EMOJI;
  return ZERO_EMOJI;
}
