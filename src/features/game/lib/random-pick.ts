export interface Participant {
  userId: string;
  nickname: string;
}

export function pickRandomLoser(
  participants: Participant[],
  index?: number,
): Participant {
  if (participants.length < 2) {
    throw new Error('최소 2명의 참여자가 필요합니다');
  }

  const selectedIndex =
    index ?? Math.floor(Math.random() * participants.length);

  return participants[selectedIndex];
}
