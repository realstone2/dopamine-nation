import { cn } from "@/shared/lib/utils";

const gapMap: Record<number, string> = {
  0: "gap-0",
  1: "gap-1",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  5: "gap-5",
  6: "gap-6",
  8: "gap-8",
};

interface HStackProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: number;
}

export function HStack({ className, gap = 4, ...props }: HStackProps) {
  return (
    <div
      className={cn("flex items-center", gapMap[gap], className)}
      {...props}
    />
  );
}
