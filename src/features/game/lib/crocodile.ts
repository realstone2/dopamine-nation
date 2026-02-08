export interface CrocodilePlayer {
  userId: string;
  nickname: string;
}

export interface CrocodileState {
  players: CrocodilePlayer[];
  teethCount: number;
  trapIndex: number;
  pressedTeeth: Set<number>;
  currentPlayerIndex: number;
  loserId: string | null;
}

export function generateTrapIndex(teethCount: number): number {
  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  return array[0] % teethCount;
}

export function initCrocodileGame(
  players: CrocodilePlayer[],
  teethCount: number = 12,
  trapIndex?: number,
): CrocodileState {
  return {
    players,
    teethCount,
    trapIndex: trapIndex ?? generateTrapIndex(teethCount),
    pressedTeeth: new Set(),
    currentPlayerIndex: 0,
    loserId: null,
  };
}

export function pressTooth(
  state: CrocodileState,
  toothIndex: number,
): CrocodileState {
  // 게임 오버 상태면 무시
  if (state.loserId !== null) return state;

  // 이미 눌린 이빨이면 무시
  if (state.pressedTeeth.has(toothIndex)) return state;

  // 범위 밖이면 무시
  if (toothIndex < 0 || toothIndex >= state.teethCount) return state;

  const newPressedTeeth = new Set(state.pressedTeeth);
  newPressedTeeth.add(toothIndex);

  // 함정 이빨인 경우
  if (toothIndex === state.trapIndex) {
    return {
      ...state,
      pressedTeeth: newPressedTeeth,
      loserId: state.players[state.currentPlayerIndex].userId,
    };
  }

  // 안전한 이빨인 경우
  return {
    ...state,
    pressedTeeth: newPressedTeeth,
    currentPlayerIndex: (state.currentPlayerIndex + 1) % state.players.length,
  };
}

export function isGameOver(state: CrocodileState): boolean {
  return state.loserId !== null;
}
