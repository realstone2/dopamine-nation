"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { createStation } from "@/features/station/api/actions";
import { Input } from "@/shared/ui/input";
import { SubmitButton } from "@/shared/ui/submit-button";
import { VStack } from "@/shared/ui/vstack";
import { Typography } from "@/shared/ui/typography";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { Button } from "@/shared/ui/button";
import { Plus } from "lucide-react";

export function CreateStationSheet() {
  const formRef = useRef<HTMLFormElement>(null);

  async function handleAction(formData: FormData) {
    try {
      await createStation(formData);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "스테이션 생성에 실패했습니다");
    }
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size="icon"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-violet-500 hover:bg-violet-600 shadow-lg"
        >
          <Plus className="h-6 w-6" />
          <span className="sr-only">새 스테이션 만들기</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="bottom" className="rounded-t-2xl">
        <SheetHeader>
          <SheetTitle>새 스테이션 만들기</SheetTitle>
        </SheetHeader>
        <form ref={formRef} action={handleAction} className="px-4 pb-8">
          <VStack gap={4}>
            <div className="space-y-2">
              <Typography variant="caption" as="label" className="text-zinc-400">
                제목 *
              </Typography>
              <Input
                name="title"
                placeholder="스테이션 이름 입력"
                maxLength={30}
                required
                autoFocus
              />
            </div>
            <SubmitButton className="w-full bg-violet-500 hover:bg-violet-600">
              스테이션 만들기
            </SubmitButton>
          </VStack>
        </form>
      </SheetContent>
    </Sheet>
  );
}
