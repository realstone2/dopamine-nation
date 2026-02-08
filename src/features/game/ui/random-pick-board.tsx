"use client";

import { useState, useCallback, useRef } from "react";
import { cn } from "@/shared/lib/utils";
import { Typography } from "@/shared/ui/typography";
import type { Member } from "./game-setup-form";

interface RandomPickBoardProps {
  players: Member[];
  onPicked: (loser: Member) => void;
}

export function RandomPickBoard({ players, onPicked }: RandomPickBoardProps) {
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const [isSpinning, setIsSpinning] = useState(false);
  const [finalIndex, setFinalIndex] = useState(-1);
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startSpin = useCallback(() => {
    if (isSpinning) return;
    setIsSpinning(true);
    setFinalIndex(-1);

    const targetIndex = Math.floor(Math.random() * players.length);
    const totalSteps = players.length * 3 + targetIndex;
    let step = 0;
    let delay = 60;

    function tick() {
      setHighlightIndex(step % players.length);
      step++;

      if (step > totalSteps) {
        setIsSpinning(false);
        setFinalIndex(targetIndex);
        onPicked(players[targetIndex]);
        return;
      }

      if (step > totalSteps - players.length) {
        delay = Math.min(delay + 40, 360);
      }

      intervalRef.current = setTimeout(tick, delay);
    }

    tick();
  }, [isSpinning, players, onPicked]);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="w-full space-y-3">
        {players.map((player, index) => (
          <div
            key={player.userId}
            className={cn(
              "flex items-center gap-3 rounded-lg border p-4 transition-all",
              index === finalIndex &&
                "scale-105 border-red-500 bg-red-500/10",
              index === highlightIndex &&
                finalIndex === -1 &&
                "border-violet-500 bg-violet-500/10",
              index !== highlightIndex &&
                index !== finalIndex &&
                "border-zinc-800"
            )}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-800 text-sm font-bold">
              {player.nickname.charAt(0)}
            </div>
            <Typography variant="body1" className="font-medium">
              {player.nickname}
            </Typography>
          </div>
        ))}
      </div>

      {finalIndex === -1 && !isSpinning && (
        <button
          type="button"
          onClick={startSpin}
          className="w-full rounded-lg bg-violet-500 py-3 font-bold text-white hover:bg-violet-600 transition-colors"
        >
          뽑기 시작!
        </button>
      )}

      {isSpinning && (
        <Typography
          variant="body1"
          className="animate-pulse text-center text-violet-400"
        >
          추첨 중...
        </Typography>
      )}
    </div>
  );
}
