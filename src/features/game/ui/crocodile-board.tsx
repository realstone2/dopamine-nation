"use client";

import { cn } from "@/shared/lib/utils";
import type { CrocodileState } from "@/features/game/lib/crocodile";

interface CrocodileBoardProps {
  state: CrocodileState;
  onPressTooth: (index: number) => void;
  disabled?: boolean;
}

export function CrocodileBoard({
  state,
  onPressTooth,
  disabled = false,
}: CrocodileBoardProps) {
  const teeth = Array.from({ length: state.teethCount }, (_, i) => i);

  return (
    <div className="mx-auto max-w-xs">
      <div className="grid grid-cols-3 gap-3 rounded-2xl border-2 border-zinc-700 bg-zinc-900 p-6">
        {teeth.map((index) => {
          const isPressed = state.pressedTeeth.has(index);
          const isTrap =
            state.loserId !== null && index === state.trapIndex;

          return (
            <button
              key={index}
              type="button"
              disabled={disabled || isPressed || state.loserId !== null}
              onClick={() => onPressTooth(index)}
              className={cn(
                "flex h-14 w-full items-center justify-center rounded-lg text-lg font-bold transition-all",
                isTrap &&
                  "animate-pulse border-2 border-red-500 bg-red-500/20 text-red-500",
                isPressed && !isTrap && "bg-zinc-800 text-zinc-600",
                !isPressed &&
                  !isTrap &&
                  "border border-zinc-600 bg-zinc-800 hover:bg-zinc-700 active:scale-95"
              )}
              aria-label={`이빨 ${index + 1}${isPressed ? " (눌림)" : ""}`}
            >
              {isTrap ? "💥" : isPressed ? "" : "🦷"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
