"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Typography } from "@/shared/ui/typography";
import { VStack } from "@/shared/ui/vstack";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import { InlineSpinner } from "@/shared/ui/inline-spinner";
import { AMOUNT_PRESETS } from "@/shared/config/constants";
import { createManualEntry } from "@/features/manual-entry/api/actions";

interface ManualMember {
  userId: string;
  nickname: string;
  avatarUrl: string | null;
}

interface ManualEntryFormProps {
  stationId: string;
  currentUserId: string;
  members: ManualMember[];
}

export function ManualEntryForm({
  stationId,
  currentUserId,
  members,
}: ManualEntryFormProps) {
  const [direction, setDirection] = useState<"give" | "receive">("give");
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [isPending, startTransition] = useTransition();

  const otherMembers = members.filter((m) => m.userId !== currentUserId);
  const parsedAmount = parseInt(amount, 10) || 0;
  const canSubmit = selectedMemberId && parsedAmount > 0;

  function handleSubmit() {
    if (!selectedMemberId || parsedAmount <= 0) return;

    startTransition(async () => {
      try {
        await createManualEntry({
          stationId,
          counterpartId: selectedMemberId,
          amount: parsedAmount,
          direction,
          description: description || undefined,
        });
        toast.success("도파민이 기록되었습니다");
        setSelectedMemberId(null);
        setAmount("");
        setDescription("");
      } catch (e) {
        toast.error(
          e instanceof Error ? e.message : "기록에 실패했습니다"
        );
      }
    });
  }

  return (
    <VStack gap={4}>
      <Typography variant="h4">수동 도파민 입력</Typography>

      {/* Direction toggle */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-zinc-900 p-1">
        <button
          type="button"
          onClick={() => setDirection("give")}
          className={`rounded-md py-2 text-sm font-medium transition-colors ${
            direction === "give"
              ? "bg-zinc-700 text-white"
              : "text-zinc-400"
          }`}
        >
          내가 줌
        </button>
        <button
          type="button"
          onClick={() => setDirection("receive")}
          className={`rounded-md py-2 text-sm font-medium transition-colors ${
            direction === "receive"
              ? "bg-zinc-700 text-white"
              : "text-zinc-400"
          }`}
        >
          내가 받음
        </button>
      </div>

      {/* Member select */}
      <div>
        <Typography variant="caption" className="mb-2 text-zinc-400">
          상대방
        </Typography>
        <div className="grid grid-cols-2 gap-2">
          {otherMembers.map((m) => (
            <button
              key={m.userId}
              type="button"
              onClick={() => setSelectedMemberId(m.userId)}
              className={`flex items-center gap-2 rounded-lg border p-3 transition-colors ${
                selectedMemberId === m.userId
                  ? "border-violet-500 bg-violet-500/10"
                  : "border-zinc-800"
              }`}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">
                  {m.nickname.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <Typography variant="body2" className="truncate">
                {m.nickname}
              </Typography>
            </button>
          ))}
        </div>
      </div>

      {/* Amount */}
      <div>
        <Typography variant="caption" className="mb-2 text-zinc-400">
          금액
        </Typography>
        <div className="grid grid-cols-4 gap-2">
          {AMOUNT_PRESETS.map((preset) => (
            <Button
              key={preset}
              variant={amount === String(preset) ? "default" : "outline"}
              size="sm"
              onClick={() => setAmount(String(preset))}
            >
              {preset.toLocaleString("ko-KR")}
            </Button>
          ))}
        </div>
        <Input
          className="mt-2"
          placeholder="직접 입력 (도파민)"
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
        />
      </div>

      {/* Description */}
      <div>
        <Typography variant="caption" className="mb-2 text-zinc-400">
          설명 (선택)
        </Typography>
        <Input
          placeholder="예: 점심 내기에서 짐"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <Button
        className="w-full bg-violet-500 hover:bg-violet-600"
        disabled={!canSubmit || isPending}
        onClick={handleSubmit}
      >
        {isPending ? (
          <>
            <InlineSpinner size="sm" className="mr-2" />
            기록 중...
          </>
        ) : (
          "도파민 기록하기"
        )}
      </Button>
    </VStack>
  );
}
