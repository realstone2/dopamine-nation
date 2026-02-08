"use client";

import { useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "@/shared/lib/utils";
import { Typography } from "@/shared/ui/typography";
import { VStack } from "@/shared/ui/vstack";
import { HStack } from "@/shared/ui/hstack";
import { Button } from "@/shared/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/shared/ui/avatar";
import { Progress } from "@/shared/ui/progress";
import { InlineSpinner } from "@/shared/ui/inline-spinner";
import {
  initCrocodileGame,
  pressTooth,
  isGameOver,
  type CrocodileState,
} from "@/features/game/lib/crocodile";
import { calculateDopamineDistribution } from "@/features/game/lib/dopamine-distribution";
import { CrocodileBoard } from "./crocodile-board";
import { GameSetupForm, type Member } from "./game-setup-form";
import { completeGame } from "@/features/game/api/actions";
import { formatDopamine } from "@/shared/lib/utils";

interface CrocodileGamePageProps {
  stationId: string;
  members: Member[];
  currentUserId: string;
}

type Phase = "setup" | "playing" | "handoff" | "result";

export function CrocodileGamePage({
  stationId,
  members,
  currentUserId,
}: CrocodileGamePageProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("setup");
  const [gameState, setGameState] = useState<CrocodileState | null>(null);
  const [betAmount, setBetAmount] = useState(0);
  const [isSaving, startSaving] = useTransition();
  const [saved, setSaved] = useState(false);

  const handleStart = useCallback(
    (selectedPlayers: Member[], amount: number) => {
      const players = selectedPlayers.map((p) => ({
        userId: p.userId,
        nickname: p.nickname,
      }));
      const state = initCrocodileGame(players);
      setGameState(state);
      setBetAmount(amount);
      setPhase("handoff");
    },
    []
  );

  function handlePressTooth(index: number) {
    if (!gameState) return;
    const newState = pressTooth(gameState, index);
    setGameState(newState);

    if (isGameOver(newState)) {
      setTimeout(() => setPhase("result"), 500);
    } else if (newState.currentPlayerIndex !== gameState.currentPlayerIndex) {
      setPhase("handoff");
    }
  }

  function handleReady() {
    setPhase("playing");
  }

  function handleSave() {
    if (!gameState || !gameState.loserId) return;

    const participants = gameState.players.map((p) => ({
      userId: p.userId,
      result: (p.userId === gameState.loserId ? "lose" : "win") as
        | "win"
        | "lose",
    }));

    const distribution = calculateDopamineDistribution(
      betAmount,
      participants
    );

    startSaving(async () => {
      try {
        await completeGame({
          stationId,
          gameType: "crocodile",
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

  // Setup phase
  if (phase === "setup") {
    return (
      <GameSetupForm
        members={members}
        currentUserId={currentUserId}
        onStart={handleStart}
        gameTitle="악어이빨"
      />
    );
  }

  if (!gameState) return null;

  // Handoff phase
  if (phase === "handoff") {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <VStack gap={4} className="items-center">
          <Typography variant="h2">
            폰을 {currentPlayer.nickname}님에게 넘겨주세요
          </Typography>
          <Button
            className="mt-8 bg-violet-500 hover:bg-violet-600"
            onClick={handleReady}
          >
            준비 완료
          </Button>
        </VStack>
      </div>
    );
  }

  // Result phase
  if (phase === "result") {
    const loser = gameState.players.find(
      (p) => p.userId === gameState.loserId
    );
    const winners = gameState.players.filter(
      (p) => p.userId !== gameState.loserId
    );
    const winPerPerson = Math.floor(betAmount / winners.length);

    return (
      <VStack gap={6} className="items-center text-center">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-8">
          <Typography variant="h2">{loser?.nickname}님 패배!</Typography>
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

  // Playing phase
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const remaining =
    gameState.teethCount - gameState.pressedTeeth.size;
  const progress = (remaining / gameState.teethCount) * 100;

  return (
    <VStack gap={6}>
      <HStack className="justify-between">
        <Typography variant="body2" className="text-zinc-400">
          판돈: {betAmount.toLocaleString("ko-KR")} 도파민
        </Typography>
      </HStack>

      <div className="rounded-lg border border-violet-500/30 bg-violet-500/10 p-4 text-center">
        <Avatar className="mx-auto">
          <AvatarFallback>{currentPlayer.nickname.charAt(0)}</AvatarFallback>
        </Avatar>
        <Typography variant="h4" className="mt-2">
          {currentPlayer.nickname}님 차례
        </Typography>
      </div>

      <CrocodileBoard state={gameState} onPressTooth={handlePressTooth} />

      <div>
        <HStack className="mb-2 justify-between">
          <Typography variant="caption" className="text-zinc-400">
            참여자
          </Typography>
          <Typography variant="caption" className="text-zinc-400">
            남은 이빨: {remaining}/{gameState.teethCount}
          </Typography>
        </HStack>
        <Progress value={progress} className="h-2" />
        <HStack gap={3} className="mt-3 justify-center">
          {gameState.players.map((p, i) => (
            <div
              key={p.userId}
              className={cn(
                "text-center",
                i === gameState.currentPlayerIndex && "text-violet-500"
              )}
            >
              <Typography variant="caption">{p.nickname}</Typography>
            </div>
          ))}
        </HStack>
      </div>
    </VStack>
  );
}
