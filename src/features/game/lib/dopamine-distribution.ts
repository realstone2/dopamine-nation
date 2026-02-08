export interface GameParticipant {
  userId: string;
  result: 'win' | 'lose';
}

export interface DopamineResult {
  userId: string;
  result: 'win' | 'lose';
  dopamineChange: number;
}

export function calculateDopamineDistribution(
  betAmount: number,
  participants: GameParticipant[],
): DopamineResult[] {
  const losers = participants.filter((p) => p.result === 'lose');
  const winners = participants.filter((p) => p.result === 'win');

  if (losers.length === 0 || winners.length === 0) {
    throw new Error('승자와 패자가 모두 있어야 합니다');
  }

  const totalLoss = betAmount * losers.length;
  const winPerPerson = Math.floor(totalLoss / winners.length);

  return participants.map((p) => ({
    userId: p.userId,
    result: p.result,
    dopamineChange: p.result === 'lose' ? -betAmount || 0 : winPerPerson,
  }));
}
