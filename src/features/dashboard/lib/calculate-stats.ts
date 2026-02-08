import type { StationMemberRole } from "@/shared/api/types";

export type MemberInput = {
  user_id: string;
  role: StationMemberRole;
  users: { nickname: string; avatar_url: string | null } | null;
};

export type GameParticipantInput = {
  user_id: string;
  result: "win" | "lose";
  dopamine_change: number | null;
};

export type ManualEntryInput = {
  from_user: string;
  to_user: string;
  amount: number;
};

export type MemberStats = {
  userId: string;
  nickname: string;
  avatarUrl: string | null;
  role: StationMemberRole;
  wins: number;
  losses: number;
  gameBalance: number;
  manualBalance: number;
  totalBalance: number;
};

/**
 * 멤버별 통계 집계 — Map 기반 O(n) 단일 패스
 * members 기준으로 출력, 비멤버 데이터는 무시
 */
export function calculateMemberStats(
  members: MemberInput[],
  gameParticipants: GameParticipantInput[],
  manualEntries: ManualEntryInput[],
): MemberStats[] {
  // 1. members 기준 Map 초기화
  const statsMap = new Map<string, MemberStats>();

  for (const member of members) {
    statsMap.set(member.user_id, {
      userId: member.user_id,
      nickname: member.users?.nickname ?? "알 수 없음",
      avatarUrl: member.users?.avatar_url ?? null,
      role: member.role,
      wins: 0,
      losses: 0,
      gameBalance: 0,
      manualBalance: 0,
      totalBalance: 0,
    });
  }

  // 2. 게임 참여 기록 집계 (비멤버 무시)
  for (const gp of gameParticipants) {
    const stat = statsMap.get(gp.user_id);
    if (!stat) continue;

    if (gp.result === "win") {
      stat.wins += 1;
    } else {
      stat.losses += 1;
    }
    stat.gameBalance += gp.dopamine_change ?? 0;
  }

  // 3. 수동 입력 집계 (비멤버 무시)
  for (const entry of manualEntries) {
    const fromStat = statsMap.get(entry.from_user);
    if (fromStat) {
      fromStat.manualBalance -= entry.amount;
    }

    const toStat = statsMap.get(entry.to_user);
    if (toStat) {
      toStat.manualBalance += entry.amount;
    }
  }

  // 4. totalBalance 계산 + 배열 반환
  for (const stat of statsMap.values()) {
    stat.totalBalance = stat.gameBalance + stat.manualBalance;
  }

  return Array.from(statsMap.values());
}
