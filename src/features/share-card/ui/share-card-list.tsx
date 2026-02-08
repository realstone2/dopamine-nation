"use client";

import { Typography } from "@/shared/ui/typography";
import { VStack } from "@/shared/ui/vstack";
import { ShareCardButton } from "./share-card-button";
import type { MemberStats } from "@/features/dashboard/lib/calculate-stats";

interface ShareCardListProps {
  stats: MemberStats[];
  stationId: string;
  stationTitle: string;
}

export function ShareCardList({
  stats,
  stationId,
  stationTitle,
}: ShareCardListProps) {
  const sorted = [...stats].sort((a, b) => b.totalBalance - a.totalBalance);

  return (
    <VStack gap={4}>
      <Typography variant="h3">놀림 카드</Typography>

      {sorted.length === 0 ? (
        <div className="py-8 text-center">
          <Typography variant="body2" className="text-zinc-400">
            게임 기록이 쌓이면 놀림 카드를 만들 수 있어요!
          </Typography>
        </div>
      ) : (
        <VStack gap={3}>
          {sorted.map((stat) => (
            <ShareCardButton
              key={stat.userId}
              stat={stat}
              stationId={stationId}
              stationTitle={stationTitle}
            />
          ))}
        </VStack>
      )}
    </VStack>
  );
}
