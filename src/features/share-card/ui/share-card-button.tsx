"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import { Typography } from "@/shared/ui/typography";
import { HStack } from "@/shared/ui/hstack";
import { VStack } from "@/shared/ui/vstack";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { formatDopamine } from "@/shared/lib/utils";
import { getTeaseMent, getTeaseEmoji } from "@/features/share-card/lib/ments";
import type { MemberStats } from "@/features/dashboard/lib/calculate-stats";
import { Copy, Share2 } from "lucide-react";

interface ShareCardButtonProps {
  stat: MemberStats;
  stationId: string;
  stationTitle: string;
}

export function ShareCardButton({
  stat,
  stationId,
  stationTitle,
}: ShareCardButtonProps) {
  const [open, setOpen] = useState(false);
  const ment = getTeaseMent(stat.totalBalance);
  const emoji = getTeaseEmoji(stat.totalBalance);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const ogUrl = `${siteUrl}/api/og/card?station=${encodeURIComponent(stationTitle)}&nickname=${encodeURIComponent(stat.nickname)}&ment=${encodeURIComponent(ment)}&wins=${stat.wins}&losses=${stat.losses}&balance=${stat.totalBalance}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(ogUrl);
      toast.success("링크가 복사되었습니다");
    } catch {
      toast.error("복사에 실패했습니다");
    }
  }

  async function handleShare() {
    const shareData = {
      title: `${stat.nickname} - ${ment}`,
      text: `${stationTitle}에서 ${stat.nickname}님의 전적: ${formatDopamine(stat.totalBalance)} 도파민`,
      url: ogUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled - ignore
      }
    } else {
      await handleCopyLink();
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <div className="flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-800 p-4 transition-colors hover:bg-zinc-900/50">
          <Avatar>
            <AvatarFallback>{stat.nickname.charAt(0)}</AvatarFallback>
          </Avatar>
          <VStack gap={1} className="flex-1">
            <Typography variant="body1" className="font-medium">
              {stat.nickname}
            </Typography>
            <Typography
              variant="body2"
              className={
                stat.totalBalance > 0
                  ? "text-emerald-500"
                  : stat.totalBalance < 0
                    ? "text-red-500"
                    : "text-zinc-400"
              }
            >
              {formatDopamine(stat.totalBalance)} 도파민
            </Typography>
            <Typography variant="caption" className="text-zinc-500">
              {ment}
            </Typography>
          </VStack>
          <Share2 className="h-5 w-5 text-zinc-500" />
        </div>
      </SheetTrigger>

      <SheetContent side="bottom" className="rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>{stat.nickname}님 놀림 카드</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-8">
          {/* OG card preview */}
          <div className="rounded-lg border border-zinc-700 bg-zinc-950 p-6">
            <Typography variant="caption" className="text-zinc-400">
              {stationTitle}
            </Typography>
            <Typography variant="h2" className="mt-2">
              {stat.nickname}
            </Typography>
            <Typography variant="body1" className="mt-1 text-zinc-400">
              {ment}
            </Typography>
            <HStack gap={4} className="mt-4">
              <div>
                <Typography variant="caption" className="text-zinc-500">
                  승리
                </Typography>
                <Typography variant="body1" className="font-bold text-emerald-500">
                  {stat.wins}
                </Typography>
              </div>
              <div>
                <Typography variant="caption" className="text-zinc-500">
                  패배
                </Typography>
                <Typography variant="body1" className="font-bold text-red-500">
                  {stat.losses}
                </Typography>
              </div>
              <div>
                <Typography variant="caption" className="text-zinc-500">
                  도파민 수지
                </Typography>
                <Typography
                  variant="body1"
                  className={`font-bold ${
                    stat.totalBalance > 0
                      ? "text-emerald-500"
                      : stat.totalBalance < 0
                        ? "text-red-500"
                        : "text-zinc-400"
                  }`}
                >
                  {formatDopamine(stat.totalBalance)}
                </Typography>
              </div>
            </HStack>
            <Typography variant="caption" className="mt-4 block text-zinc-600">
              도파민의 민족
            </Typography>
          </div>

          <VStack gap={2}>
            <Button className="w-full" onClick={handleShare}>
              <Share2 className="mr-2 h-4 w-4" />
              공유하기
            </Button>
            <Button variant="outline" className="w-full" onClick={handleCopyLink}>
              <Copy className="mr-2 h-4 w-4" />
              링크 복사
            </Button>
          </VStack>
        </div>
      </SheetContent>
    </Sheet>
  );
}
