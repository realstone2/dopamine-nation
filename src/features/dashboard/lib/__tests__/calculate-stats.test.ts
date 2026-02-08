import { describe, it, expect } from "vitest";
import { calculateMemberStats } from "../calculate-stats";
import type {
  MemberInput,
  GameParticipantInput,
  ManualEntryInput,
} from "../calculate-stats";

// 헬퍼: 멤버 생성
function mkMember(
  userId: string,
  nickname: string,
  role: "owner" | "member" = "member",
): MemberInput {
  return { user_id: userId, role, users: { nickname, avatar_url: null } };
}

describe("calculateMemberStats", () => {
  it("게임 + 수동 입력 없는 경우: 모든 값 0", () => {
    const members: MemberInput[] = [mkMember("u1", "A", "owner")];
    const stats = calculateMemberStats(members, [], []);
    expect(stats).toHaveLength(1);
    expect(stats[0]).toMatchObject({
      userId: "u1",
      nickname: "A",
      wins: 0,
      losses: 0,
      gameBalance: 0,
      manualBalance: 0,
      totalBalance: 0,
    });
  });

  it("게임 결과 반영", () => {
    const members = [mkMember("u1", "A"), mkMember("u2", "B")];
    const gameParticipants: GameParticipantInput[] = [
      { user_id: "u1", result: "win", dopamine_change: 1000 },
      { user_id: "u2", result: "lose", dopamine_change: -1000 },
    ];
    const stats = calculateMemberStats(members, gameParticipants, []);
    const u1 = stats.find((s) => s.userId === "u1")!;
    const u2 = stats.find((s) => s.userId === "u2")!;
    expect(u1.wins).toBe(1);
    expect(u1.losses).toBe(0);
    expect(u1.gameBalance).toBe(1000);
    expect(u2.wins).toBe(0);
    expect(u2.losses).toBe(1);
    expect(u2.gameBalance).toBe(-1000);
  });

  it("수동 입력 반영", () => {
    const members = [mkMember("u1", "A"), mkMember("u2", "B")];
    const manualEntries: ManualEntryInput[] = [
      { from_user: "u1", to_user: "u2", amount: 500 },
    ];
    const stats = calculateMemberStats(members, [], manualEntries);
    const u1 = stats.find((s) => s.userId === "u1")!;
    const u2 = stats.find((s) => s.userId === "u2")!;
    expect(u1.manualBalance).toBe(-500);
    expect(u2.manualBalance).toBe(500);
  });

  it("게임 + 수동 합산 totalBalance", () => {
    const members = [mkMember("u1", "A"), mkMember("u2", "B")];
    const gameParticipants: GameParticipantInput[] = [
      { user_id: "u1", result: "win", dopamine_change: 1000 },
      { user_id: "u2", result: "lose", dopamine_change: -1000 },
    ];
    const manualEntries: ManualEntryInput[] = [
      { from_user: "u1", to_user: "u2", amount: 300 },
    ];
    const stats = calculateMemberStats(members, gameParticipants, manualEntries);
    const u1 = stats.find((s) => s.userId === "u1")!;
    const u2 = stats.find((s) => s.userId === "u2")!;
    expect(u1.totalBalance).toBe(700); // 1000 - 300
    expect(u2.totalBalance).toBe(-700); // -1000 + 300
  });

  it("users가 null인 멤버: 닉네임 '알 수 없음'", () => {
    const members: MemberInput[] = [
      { user_id: "u1", role: "owner", users: null },
    ];
    const stats = calculateMemberStats(members, [], []);
    expect(stats[0].nickname).toBe("알 수 없음");
    expect(stats[0].avatarUrl).toBeNull();
  });

  it("여러 게임 결과 누적", () => {
    const members = [mkMember("u1", "A")];
    const gameParticipants: GameParticipantInput[] = [
      { user_id: "u1", result: "win", dopamine_change: 500 },
      { user_id: "u1", result: "lose", dopamine_change: -300 },
      { user_id: "u1", result: "win", dopamine_change: 200 },
    ];
    const stats = calculateMemberStats(members, gameParticipants, []);
    expect(stats[0].wins).toBe(2);
    expect(stats[0].losses).toBe(1);
    expect(stats[0].gameBalance).toBe(400); // 500 - 300 + 200
  });

  it("역할(role)이 올바르게 전달됨", () => {
    const members = [mkMember("u1", "A", "owner"), mkMember("u2", "B", "member")];
    const stats = calculateMemberStats(members, [], []);
    expect(stats.find((s) => s.userId === "u1")!.role).toBe("owner");
    expect(stats.find((s) => s.userId === "u2")!.role).toBe("member");
  });
});

describe("calculateMemberStats 엣지 케이스", () => {
  it("멤버가 게임에 참여하지 않은 경우 → 해당 멤버 wins=0, losses=0, gameBalance=0", () => {
    const members = [mkMember("u1", "A"), mkMember("u2", "B")];
    const gameParticipants: GameParticipantInput[] = [
      { user_id: "u1", result: "win", dopamine_change: 100 },
    ];
    const stats = calculateMemberStats(members, gameParticipants, []);
    const u2 = stats.find((s) => s.userId === "u2")!;
    expect(u2.wins).toBe(0);
    expect(u2.losses).toBe(0);
    expect(u2.gameBalance).toBe(0);
  });

  it("dopamine_change가 null인 경우 → 0으로 처리", () => {
    const members = [mkMember("u1", "A")];
    const gameParticipants: GameParticipantInput[] = [
      { user_id: "u1", result: "win", dopamine_change: null },
    ];
    const stats = calculateMemberStats(members, gameParticipants, []);
    expect(stats[0].gameBalance).toBe(0);
    expect(stats[0].wins).toBe(1);
  });

  it("수동 입력이 여러 건 누적", () => {
    const members = [mkMember("u1", "A"), mkMember("u2", "B")];
    const manualEntries: ManualEntryInput[] = [
      { from_user: "u1", to_user: "u2", amount: 100 },
      { from_user: "u1", to_user: "u2", amount: 200 },
      { from_user: "u2", to_user: "u1", amount: 50 },
    ];
    const stats = calculateMemberStats(members, [], manualEntries);
    const u1 = stats.find((s) => s.userId === "u1")!;
    const u2 = stats.find((s) => s.userId === "u2")!;
    expect(u1.manualBalance).toBe(-250); // -100 -200 +50
    expect(u2.manualBalance).toBe(250); // +100 +200 -50
  });

  it("빈 members 배열 → 빈 결과 반환", () => {
    const stats = calculateMemberStats([], [], []);
    expect(stats).toHaveLength(0);
  });

  it("gameParticipants에 members에 없는 user_id → 무시", () => {
    const members = [mkMember("u1", "A")];
    const gameParticipants: GameParticipantInput[] = [
      { user_id: "u999", result: "win", dopamine_change: 100 },
    ];
    const stats = calculateMemberStats(members, gameParticipants, []);
    expect(stats).toHaveLength(1);
    expect(stats[0].gameBalance).toBe(0);
  });
});
