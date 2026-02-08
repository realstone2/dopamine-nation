import { describe, it, expect } from 'vitest';
import { pickRandomLoser, type Participant } from '../random-pick';

describe('pickRandomLoser', () => {
  const threeParticipants: Participant[] = [
    { userId: 'u1', nickname: 'A' },
    { userId: 'u2', nickname: 'B' },
    { userId: 'u3', nickname: 'C' },
  ];

  const twoParticipants: Participant[] = [
    { userId: 'u1', nickname: 'A' },
    { userId: 'u2', nickname: 'B' },
  ];

  it('참여자 배열에서 1명을 반환', () => {
    const loser = pickRandomLoser(threeParticipants);
    expect(threeParticipants.map((p) => p.userId)).toContain(loser.userId);
  });

  it('2명일 때: 둘 중 1명 반환', () => {
    const loser = pickRandomLoser(twoParticipants);
    expect(['u1', 'u2']).toContain(loser.userId);
  });

  it('1명 -> 에러 (최소 2명 필요)', () => {
    expect(() => pickRandomLoser([{ userId: 'u1', nickname: 'A' }])).toThrow(
      '최소 2명의 참여자가 필요합니다',
    );
  });

  it('빈 배열 -> 에러', () => {
    expect(() => pickRandomLoser([])).toThrow('최소 2명의 참여자가 필요합니다');
  });

  it('100회 실행 시 균등 분포 경향 (3명, 각 20% 이상)', () => {
    const counts: Record<string, number> = { u1: 0, u2: 0, u3: 0 };
    for (let i = 0; i < 300; i++) {
      counts[pickRandomLoser(threeParticipants).userId]++;
    }
    expect(counts.u1).toBeGreaterThan(60);
    expect(counts.u2).toBeGreaterThan(60);
    expect(counts.u3).toBeGreaterThan(60);
  });

  it('DI 주입된 인덱스로 결정론적 테스트', () => {
    const loser = pickRandomLoser(twoParticipants, 1);
    expect(loser.userId).toBe('u2');
  });

  it('DI 인덱스 0으로 첫 번째 참여자 반환', () => {
    const loser = pickRandomLoser(twoParticipants, 0);
    expect(loser.userId).toBe('u1');
  });
});
