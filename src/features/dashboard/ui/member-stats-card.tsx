import { Avatar, AvatarImage, AvatarFallback } from "@/shared/ui/avatar";
import { Badge } from "@/shared/ui/badge";
import { Typography } from "@/shared/ui/typography";
import { HStack } from "@/shared/ui/hstack";
import { VStack } from "@/shared/ui/vstack";
import { Separator } from "@/shared/ui/separator";
import { formatDopamine } from "@/shared/lib/utils";
import type { MemberStats } from "@/features/dashboard/lib/calculate-stats";
import { getTeaseMent } from "@/features/share-card/lib/ments";

interface MemberStatsCardProps {
  stat: MemberStats;
  rank: number;
}

export function MemberStatsCard({ stat, rank }: MemberStatsCardProps) {
  const isPositive = stat.totalBalance > 0;
  const isNegative = stat.totalBalance < 0;

  return (
    <div className="rounded-lg border border-zinc-800 p-4">
      <HStack gap={3} className="items-start">
        <Typography
          variant="h4"
          className="w-6 text-center text-zinc-500"
        >
          {rank}
        </Typography>
        <Avatar>
          <AvatarImage src={stat.avatarUrl ?? undefined} />
          <AvatarFallback>{stat.nickname.charAt(0)}</AvatarFallback>
        </Avatar>
        <VStack gap={1} className="flex-1">
          <HStack gap={2} className="items-center">
            <Typography variant="body1" className="font-medium">
              {stat.nickname}
            </Typography>
            {stat.role === "owner" && (
              <Badge variant="secondary" className="text-xs">
                방장
              </Badge>
            )}
          </HStack>
          <Typography
            variant="h4"
            className={
              isPositive
                ? "text-emerald-500"
                : isNegative
                  ? "text-red-500"
                  : "text-zinc-400"
            }
          >
            {formatDopamine(stat.totalBalance)} 도파민
          </Typography>
        </VStack>
      </HStack>

      <Separator className="my-3" />

      <div className="grid grid-cols-4 gap-2 text-center">
        <div>
          <Typography variant="caption" className="text-zinc-500">
            승
          </Typography>
          <Typography variant="body2" className="font-medium">
            {stat.wins}
          </Typography>
        </div>
        <div>
          <Typography variant="caption" className="text-zinc-500">
            패
          </Typography>
          <Typography variant="body2" className="font-medium">
            {stat.losses}
          </Typography>
        </div>
        <div>
          <Typography variant="caption" className="text-zinc-500">
            게임
          </Typography>
          <Typography
            variant="body2"
            className={`font-medium ${stat.gameBalance >= 0 ? "text-emerald-500" : "text-red-500"}`}
          >
            {formatDopamine(stat.gameBalance)}
          </Typography>
        </div>
        <div>
          <Typography variant="caption" className="text-zinc-500">
            수동
          </Typography>
          <Typography
            variant="body2"
            className={`font-medium ${stat.manualBalance >= 0 ? "text-emerald-500" : "text-red-500"}`}
          >
            {formatDopamine(stat.manualBalance)}
          </Typography>
        </div>
      </div>

      {stat.totalBalance !== 0 && (
        <div className="mt-3">
          <Badge
            variant={isNegative ? "destructive" : "default"}
            className="text-xs"
          >
            {getTeaseMent(stat.totalBalance)}
          </Badge>
        </div>
      )}
    </div>
  );
}
