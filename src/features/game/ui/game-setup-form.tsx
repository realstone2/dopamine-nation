"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Typography } from "@/shared/ui/typography";
import { VStack } from "@/shared/ui/vstack";
import { Avatar, AvatarImage, AvatarFallback } from "@/shared/ui/avatar";
import { AMOUNT_PRESETS } from "@/shared/config/constants";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/ui/alert-dialog";
import { Check } from "lucide-react";

export interface Member {
  userId: string;
  nickname: string;
  avatarUrl: string | null;
}

interface GameSetupFormProps {
  members: Member[];
  currentUserId: string;
  onStart: (selectedPlayers: Member[], betAmount: number) => void;
  gameTitle: string;
}

export function GameSetupForm({
  members,
  currentUserId,
  onStart,
  gameTitle,
}: GameSetupFormProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set([currentUserId])
  );
  const [betAmount, setBetAmount] = useState<string>("");
  const [showConfirm, setShowConfirm] = useState(false);

  function togglePlayer(userId: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  }

  function selectAll() {
    setSelectedIds(new Set(members.map((m) => m.userId)));
  }

  const amount = parseInt(betAmount, 10) || 0;
  const selectedPlayers = members.filter((m) => selectedIds.has(m.userId));
  const canStart = selectedPlayers.length >= 2 && amount > 0;

  function handleConfirmStart() {
    setShowConfirm(false);
    onStart(selectedPlayers, amount);
  }

  return (
    <VStack gap={6}>
      <div>
        <Typography variant="h4" className="mb-3">
          참여자 선택 (2명 이상)
        </Typography>
        <VStack gap={2}>
          {members.map((m) => (
            <button
              key={m.userId}
              type="button"
              onClick={() => togglePlayer(m.userId)}
              className={`flex items-center gap-3 rounded-lg border p-3 transition-colors ${
                selectedIds.has(m.userId)
                  ? "border-violet-500 bg-violet-500/10"
                  : "border-zinc-800"
              }`}
            >
              <Avatar>
                <AvatarImage src={m.avatarUrl ?? undefined} />
                <AvatarFallback>{m.nickname.charAt(0)}</AvatarFallback>
              </Avatar>
              <Typography variant="body1" className="flex-1 text-left">
                {m.nickname}
              </Typography>
              {selectedIds.has(m.userId) && (
                <Check className="h-5 w-5 text-violet-500" />
              )}
            </button>
          ))}
        </VStack>
        <Button variant="ghost" size="sm" className="mt-2" onClick={selectAll}>
          전체 선택
        </Button>
      </div>

      <div>
        <Typography variant="h4" className="mb-3">
          판돈 설정
        </Typography>
        <div className="grid grid-cols-4 gap-2">
          {AMOUNT_PRESETS.map((preset) => (
            <Button
              key={preset}
              variant={betAmount === String(preset) ? "default" : "outline"}
              size="sm"
              onClick={() => setBetAmount(String(preset))}
            >
              {preset.toLocaleString("ko-KR")}
            </Button>
          ))}
        </div>
        <Input
          className="mt-2"
          placeholder="직접 입력 (도파민)"
          inputMode="numeric"
          value={betAmount}
          onChange={(e) => setBetAmount(e.target.value.replace(/\D/g, ""))}
        />
      </div>

      {amount > 0 && selectedPlayers.length >= 2 && (
        <Typography variant="body2" className="text-zinc-400">
          패배자가 {amount.toLocaleString("ko-KR")}도파민 차감, 나머지{" "}
          {selectedPlayers.length - 1}명이{" "}
          {Math.floor(amount / (selectedPlayers.length - 1)).toLocaleString(
            "ko-KR"
          )}
          도파민씩 획득
        </Typography>
      )}

      <Button
        className="w-full bg-violet-500 hover:bg-violet-600"
        disabled={!canStart}
        onClick={() => setShowConfirm(true)}
      >
        게임 시작
      </Button>

      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {amount.toLocaleString("ko-KR")}도파민을 걸고{" "}
              {selectedPlayers.length}명이 {gameTitle}을 시작합니다
            </AlertDialogTitle>
            <AlertDialogDescription>
              {selectedPlayers.map((p) => p.nickname).join(", ")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmStart}>
              시작하기
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </VStack>
  );
}
