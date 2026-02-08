import { Typography } from "@/shared/ui/typography";
import { HStack } from "@/shared/ui/hstack";
import { VStack } from "@/shared/ui/vstack";
import { MemberStatsCard } from "./member-stats-card";
import type { MemberStats } from "@/features/dashboard/lib/calculate-stats";

interface DashboardListProps {
  stats: MemberStats[];
  memberCount: number;
}

export function DashboardList({ stats, memberCount }: DashboardListProps) {
  const sorted = [...stats].sort((a, b) => b.totalBalance - a.totalBalance);

  return (
    <VStack gap={4}>
      <HStack className="items-center justify-between">
        <Typography variant="h3">대시보드</Typography>
        <Typography variant="caption" className="text-zinc-400">
          멤버 {memberCount}명
        </Typography>
      </HStack>

      {sorted.length === 0 ? (
        <div className="py-8 text-center">
          <Typography variant="body2" className="text-zinc-400">
            아직 기록이 없습니다
          </Typography>
        </div>
      ) : (
        <VStack gap={3}>
          {sorted.map((stat, index) => (
            <MemberStatsCard
              key={stat.userId}
              stat={stat}
              rank={index + 1}
            />
          ))}
        </VStack>
      )}
    </VStack>
  );
}
