import Link from "next/link";
import { Button } from "@/shared/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <h2 className="text-xl font-bold">페이지를 찾을 수 없습니다</h2>
      <p className="mt-2 text-sm text-zinc-400">
        요청하신 페이지가 존재하지 않습니다
      </p>
      <Button asChild className="mt-6">
        <Link href="/">홈으로 돌아가기</Link>
      </Button>
    </div>
  );
}
