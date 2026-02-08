import { describe, it, expect } from 'vitest';
import {
  calculateDopamineDistribution,
  type GameParticipant,
} from '../dopamine-distribution';

describe('calculateDopamineDistribution', () => {
  it('2명, 패자 1명, 판돈 1000 -> 패자 -1000, 승자 +1000', () => {
    const result = calculateDopamineDistribution(1000, [
      { userId: 'u1', result: 'win' },
      { userId: 'u2', result: 'lose' },
    ]);
    expect(result).toEqual([
      { userId: 'u1', result: 'win', dopamineChange: 1000 },
      { userId: 'u2', result: 'lose', dopamineChange: -1000 },
    ]);
  });

  it('3명, 패자 1명, 판돈 1000 -> 패자 -1000, 승자 각 +500', () => {
    const result = calculateDopamineDistribution(1000, [
      { userId: 'u1', result: 'win' },
      { userId: 'u2', result: 'win' },
      { userId: 'u3', result: 'lose' },
    ]);
    expect(result.find((r) => r.userId === 'u3')!.dopamineChange).toBe(-1000);
    expect(result.find((r) => r.userId === 'u1')!.dopamineChange).toBe(500);
    expect(result.find((r) => r.userId === 'u2')!.dopamineChange).toBe(500);
  });

  it('4명, 패자 1명, 판돈 100 -> 패자 -100, 승자 각 +33 (나머지 1 소멸)', () => {
    const result = calculateDopamineDistribution(100, [
      { userId: 'u1', result: 'win' },
      { userId: 'u2', result: 'win' },
      { userId: 'u3', result: 'win' },
      { userId: 'u4', result: 'lose' },
    ]);
    expect(result.find((r) => r.userId === 'u4')!.dopamineChange).toBe(-100);
    expect(result.find((r) => r.userId === 'u1')!.dopamineChange).toBe(33);
    expect(result.find((r) => r.userId === 'u2')!.dopamineChange).toBe(33);
    expect(result.find((r) => r.userId === 'u3')!.dopamineChange).toBe(33);
  });

  it('3명, 패자 2명, 판돈 500 -> 패자 각 -500, 승자 +1000', () => {
    const result = calculateDopamineDistribution(500, [
      { userId: 'u1', result: 'win' },
      { userId: 'u2', result: 'lose' },
      { userId: 'u3', result: 'lose' },
    ]);
    expect(result.find((r) => r.userId === 'u1')!.dopamineChange).toBe(1000);
    expect(result.find((r) => r.userId === 'u2')!.dopamineChange).toBe(-500);
    expect(result.find((r) => r.userId === 'u3')!.dopamineChange).toBe(-500);
  });

  it('모두 win -> 에러 (패자 없음)', () => {
    expect(() =>
      calculateDopamineDistribution(100, [
        { userId: 'u1', result: 'win' },
        { userId: 'u2', result: 'win' },
      ]),
    ).toThrow('승자와 패자가 모두 있어야 합니다');
  });

  it('모두 lose -> 에러 (승자 없음)', () => {
    expect(() =>
      calculateDopamineDistribution(100, [
        { userId: 'u1', result: 'lose' },
        { userId: 'u2', result: 'lose' },
      ]),
    ).toThrow('승자와 패자가 모두 있어야 합니다');
  });

  it('판돈 0 -> 모든 dopamineChange가 0', () => {
    const result = calculateDopamineDistribution(0, [
      { userId: 'u1', result: 'win' },
      { userId: 'u2', result: 'lose' },
    ]);
    expect(result.find((r) => r.userId === 'u1')!.dopamineChange).toBe(0);
    expect(result.find((r) => r.userId === 'u2')!.dopamineChange).toBe(0);
  });

  it('판돈 1 + 승자 3명 -> 패자 -1, 승자 각 +0 (나머지 1 소멸)', () => {
    const result = calculateDopamineDistribution(1, [
      { userId: 'u1', result: 'win' },
      { userId: 'u2', result: 'win' },
      { userId: 'u3', result: 'win' },
      { userId: 'u4', result: 'lose' },
    ]);
    expect(result.find((r) => r.userId === 'u4')!.dopamineChange).toBe(-1);
    expect(result.find((r) => r.userId === 'u1')!.dopamineChange).toBe(0);
  });
});
