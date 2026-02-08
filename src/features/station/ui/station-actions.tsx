"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { MoreVertical } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/shared/ui/alert-dialog";
import { InlineSpinner } from "@/shared/ui/inline-spinner";
import { deleteStation, leaveStation } from "@/features/station/api/actions";

interface StationActionsProps {
  stationId: string;
  role: "owner" | "member";
}

export function StationActions({ stationId, role }: StationActionsProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      try {
        await deleteStation(stationId);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "삭제에 실패했습니다");
      }
    });
  }

  function handleLeave() {
    startTransition(async () => {
      try {
        await leaveStation(stationId);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "탈퇴에 실패했습니다");
      }
    });
  }

  return (
    <AlertDialog>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon">
            <MoreVertical className="h-5 w-5" />
            <span className="sr-only">더보기</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {role === "owner" ? (
            <AlertDialogTrigger asChild>
              <DropdownMenuItem className="text-red-500 focus:text-red-500">
                스테이션 삭제
              </DropdownMenuItem>
            </AlertDialogTrigger>
          ) : (
            <AlertDialogTrigger asChild>
              <DropdownMenuItem className="text-red-500 focus:text-red-500">
                스테이션 탈퇴
              </DropdownMenuItem>
            </AlertDialogTrigger>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {role === "owner" ? "스테이션을 삭제하시겠습니까?" : "스테이션을 탈퇴하시겠습니까?"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {role === "owner"
              ? "모든 게임 기록과 멤버 정보가 삭제됩니다. 이 작업은 되돌릴 수 없습니다."
              : "탈퇴 후에는 초대 링크를 통해 다시 참여할 수 있습니다."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>취소</AlertDialogCancel>
          <AlertDialogAction
            onClick={role === "owner" ? handleDelete : handleLeave}
            disabled={isPending}
            className="bg-red-500 hover:bg-red-600"
          >
            {isPending ? (
              <>
                <InlineSpinner size="sm" className="mr-2" />
                처리 중...
              </>
            ) : role === "owner" ? (
              "삭제"
            ) : (
              "탈퇴"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
