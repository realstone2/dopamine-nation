"use client";

import { useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Typography } from "@/shared/ui/typography";
import { VStack } from "@/shared/ui/vstack";
import { HStack } from "@/shared/ui/hstack";
import { Button } from "@/shared/ui/button";
import { InlineSpinner } from "@/shared/ui/inline-spinner";
import { calculateDopamineDistribution } from "@/features/game/lib/dopamine-distribution";
import { RandomPickBoard } from "./random-pick-board";
import { GameSetupForm, type Member } from "./game-setup-form";
import { completeGame } from "@/features/game/api/actions";
import { formatDopamine } from "@/shared/lib/utils";

interface RandomPickGamePageProps {
  stationId: string;
  members: Member[];
  currentUserId: string;
}

type Phase = "setup" | "playing" | "result";

export function RandomPickGamePage({
  stationId,
  members,
  currentUserId,
}: RandomPickGamePageProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("setup");
  const [selectedPlayers, setSelectedPlayers] = useState<Member[]>([]);
  const [betAmount, setBetAmount] = useState(0);
  const [loser, setLoser] = useState<Member | null>(null);
  const [isSaving, startSaving] = useTransition();
  const [saved, setSaved] = useState(false);

  const handleStart = useCallback(
    (players: Member[], amount: number) => {
      setSelectedPlayers(players);
      setBetAmount(amount);
      setPhase("playing");
    },
    []
  );

  const handlePicked = useCallback(
    (picked: Member) => {
      setLoser(picked);
      setTimeout(() => setPhase("result"), 1000);
    },
    []
  );

  function handleSave() {
    if (!loser) return;

    const participants = selectedPlayers.map((p) => ({
      userId: p.userId,
      result: (p.userId === loser.userId ? "lose" : "win") as "win" | "lose",
    }));

    const distribution = calculateDopamineDistribution(
      betAmount,
      participants
    );

    startSaving(async () => {
      try {
        await completeGame({
          stationId,
          gameType: "random-pick",
          betAmount,
          results: distribution.map((d) => ({
            userId: d.userId,
            result: d.result,
            dopamineChange: d.dopamineChange,
          })),
        });
        setSaved(true);
        toast.success("게임 결과가 저장되었습니다");
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "결과 저장에 실패했습니다"
        );
      }
    });
  }

  if (phase === "setup") {
    return (
      <GameSetupForm
        members={members}
        currentUserId={currentUserId}
        onStart={handleStart}
        gameTitle="랜덤뽑기"
      />
    );
  }

  if (phase === "playing") {
    return (
      <VStack gap={6}>
        <Typography variant="body2" className="text-zinc-400">
          판돈: {betAmount.toLocaleString("ko-KR")} 도파민
        </Typography>
        <RandomPickBoard players={selectedPlayers} onPicked={handlePicked} />
      </VStack>
    );
  }

  // Result
  if (!loser) return null;
  const winners = selectedPlayers.filter(
    (p) => p.userId !== loser.userId
  );
  const winPerPerson = Math.floor(betAmount / winners.length);

  return (
    <VStack gap={6} className="items-center text-center">
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8">
        <Typography variant="h2">{loser.nickname}님 당첨!</Typography>
        <Typography variant="h3" className="mt-2 text-red-500">
          {formatDopamine(-betAmount)} 도파민
        </Typography>
      </div>

      <VStack gap={2} className="w-full">
        {winners.map((w) => (
          <HStack key={w.userId} className="justify-between rounded-lg border border-zinc-800 p-3">
            <Typography variant="body1">{w.nickname}</Typography>
            <Typography variant="body1" className="text-emerald-500">
              {formatDopamine(winPerPerson)} 도파민
            </Typography>
          </HStack>
        ))}
      </VStack>

      <VStack gap={3} className="w-full">
        <Button
          className="w-full bg-violet-500 hover:bg-violet-600"
          disabled={isSaving || saved}
          onClick={handleSave}
        >
          {isSaving ? (
            <>
              <InlineSpinner size="sm" className="mr-2" />
              저장 중...
            </>
          ) : saved ? (
            "저장 완료 ✓"
          ) : (
            "결과 저장하기"
          )}
        </Button>
        <Button
          variant="ghost"
          onClick={() => router.push(`/stations/${stationId}`)}
        >
          스테이션으로 돌아가기
        </Button>
      </VStack>
    </VStack>
  );
}
