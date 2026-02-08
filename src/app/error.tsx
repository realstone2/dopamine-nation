"use client";

import { Button } from "@/shared/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <h2 className="text-xl font-bold">문제가 발생했습니다</h2>
      <p className="mt-2 text-sm text-zinc-400">
        {error.message || "잠시 후 다시 시도해주세요"}
      </p>
      <Button onClick={reset} className="mt-6">
        다시 시도
      </Button>
    </div>
  );
}
