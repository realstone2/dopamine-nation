import { cn } from "@/shared/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-zinc-800",
        "motion-reduce:animate-none motion-reduce:bg-zinc-700",
        className
      )}
      role="status"
      aria-label="콘텐츠를 불러오는 중입니다"
      {...props}
    />
  );
}

export { Skeleton };
