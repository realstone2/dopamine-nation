import { describe, it, expect } from 'vitest';
import {
  generateTrapIndex,
  initCrocodileGame,
  pressTooth,
  isGameOver,
  type CrocodilePlayer,
  type CrocodileState,
} from '../crocodile';

describe('generateTrapIndex', () => {
  it('항상 [0, teethCount) 범위 내의 값을 반환', () => {
    for (let i = 0; i < 100; i++) {
      const index = generateTrapIndex(12);
      expect(index).toBeGreaterThanOrEqual(0);
      expect(index).toBeLessThan(12);
    }
  });

  it('100회 호출 시 최소 2가지 이상의 다른 값을 생성 (비결정적)', () => {
    const values = new Set<number>();
    for (let i = 0; i < 100; i++) {
      values.add(generateTrapIndex(12));
    }
    expect(values.size).toBeGreaterThanOrEqual(2);
  });

  it('teethCount=1일 때 항상 0을 반환', () => {
    for (let i = 0; i < 10; i++) {
      expect(generateTrapIndex(1)).toBe(0);
    }
  });
});

describe('initCrocodileGame', () => {
  const players: CrocodilePlayer[] = [
    { userId: 'u1', nickname: 'A' },
    { userId: 'u2', nickname: 'B' },
  ];

  it('기본 이빨 개수(12)로 초기화', () => {
    const state = initCrocodileGame(players);
    expect(state.teethCount).toBe(12);
    expect(state.pressedTeeth.size).toBe(0);
    expect(state.currentPlayerIndex).toBe(0);
    expect(state.loserId).toBeNull();
    expect(state.players).toHaveLength(2);
    expect(state.trapIndex).toBeGreaterThanOrEqual(0);
    expect(state.trapIndex).toBeLessThan(12);
  });

  it('커스텀 이빨 개수로 초기화', () => {
    const state = initCrocodileGame(players, 6);
    expect(state.teethCount).toBe(6);
    expect(state.trapIndex).toBeGreaterThanOrEqual(0);
    expect(state.trapIndex).toBeLessThan(6);
  });

  it('명시적 trapIndex 지정', () => {
    const state = initCrocodileGame(players, 12, 5);
    expect(state.trapIndex).toBe(5);
    expect(state.teethCount).toBe(12);
  });
});

describe('pressTooth', () => {
  const players: CrocodilePlayer[] = [
    { userId: 'u1', nickname: 'A' },
    { userId: 'u2', nickname: 'B' },
  ];

  it('안전한 이빨: 다음 플레이어로 턴 이동', () => {
    const state = initCrocodileGame(players, 12, 5);
    const next = pressTooth(state, 0);
    expect(next.pressedTeeth.has(0)).toBe(true);
    expect(next.currentPlayerIndex).toBe(1);
    expect(next.loserId).toBeNull();
  });

  it('함정 이빨: 현재 플레이어가 패배', () => {
    const state = initCrocodileGame(players, 12, 5);
    const next = pressTooth(state, 5);
    expect(next.loserId).toBe('u1');
    expect(next.pressedTeeth.has(5)).toBe(true);
  });

  it('이미 눌린 이빨: 상태 변화 없음 (같은 참조 반환)', () => {
    const state = initCrocodileGame(players, 12, 5);
    const after1 = pressTooth(state, 0);
    const after2 = pressTooth(after1, 0);
    expect(after2).toBe(after1);
  });

  it('게임 오버 후 추가 입력 무시 (같은 참조 반환)', () => {
    const state = initCrocodileGame(players, 12, 5);
    const gameOver = pressTooth(state, 5);
    expect(gameOver.loserId).toBe('u1');
    const after = pressTooth(gameOver, 3);
    expect(after).toBe(gameOver);
  });

  it('3명 플레이어: 턴 순환 확인 (0->1->2->0)', () => {
    const threePlayers: CrocodilePlayer[] = [
      { userId: 'u1', nickname: 'A' },
      { userId: 'u2', nickname: 'B' },
      { userId: 'u3', nickname: 'C' },
    ];
    const state = initCrocodileGame(threePlayers, 12, 11);
    expect(state.currentPlayerIndex).toBe(0);

    const s1 = pressTooth(state, 0);
    expect(s1.currentPlayerIndex).toBe(1);

    const s2 = pressTooth(s1, 1);
    expect(s2.currentPlayerIndex).toBe(2);

    const s3 = pressTooth(s2, 2);
    expect(s3.currentPlayerIndex).toBe(0);
  });
});

describe('pressTooth 엣지 케이스', () => {
  const players: CrocodilePlayer[] = [
    { userId: 'u1', nickname: 'A' },
    { userId: 'u2', nickname: 'B' },
  ];

  it('모든 안전한 이빨을 순서대로 누른 후 마지막(함정) 이빨 누름 -> 패배', () => {
    let state = initCrocodileGame(players, 3, 2);
    state = pressTooth(state, 0); // safe, turn -> u2
    state = pressTooth(state, 1); // safe, turn -> u1
    state = pressTooth(state, 2); // bomb, u1 loses
    expect(state.loserId).toBe('u1');
  });

  it('범위 밖 toothIndex (음수) -> 같은 참조 반환 (무시)', () => {
    const state = initCrocodileGame(players, 12, 5);
    const next = pressTooth(state, -1);
    expect(next).toBe(state);
  });

  it('범위 밖 toothIndex (teethCount 이상) -> 같은 참조 반환 (무시)', () => {
    const state = initCrocodileGame(players, 12, 5);
    const next = pressTooth(state, 99);
    expect(next).toBe(state);
  });
});

describe('isGameOver', () => {
  const players: CrocodilePlayer[] = [
    { userId: 'u1', nickname: 'A' },
    { userId: 'u2', nickname: 'B' },
  ];

  it('게임 진행 중: false', () => {
    const state = initCrocodileGame(players, 12, 5);
    expect(isGameOver(state)).toBe(false);
  });

  it('패배자 결정 후: true', () => {
    const state = initCrocodileGame(players, 12, 5);
    const gameOver = pressTooth(state, 5);
    expect(isGameOver(gameOver)).toBe(true);
  });
});

describe('불변성 보장', () => {
  it('pressTooth가 원래 state를 변형하지 않음', () => {
    const players: CrocodilePlayer[] = [
      { userId: 'u1', nickname: 'A' },
      { userId: 'u2', nickname: 'B' },
    ];
    const state = initCrocodileGame(players, 12, 5);
    const originalPressedTeeth = new Set(state.pressedTeeth);
    const originalPlayerIndex = state.currentPlayerIndex;
    pressTooth(state, 0);
    expect(state.pressedTeeth).toEqual(originalPressedTeeth);
    expect(state.currentPlayerIndex).toBe(originalPlayerIndex);
  });
});
