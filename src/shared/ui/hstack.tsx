import { cn } from "@/shared/lib/utils";

interface HStackProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: number;
}

export function HStack({ className, gap = 4, ...props }: HStackProps) {
  return (
    <div
      className={cn("flex items-center", `gap-${gap}`, className)}
      {...props}
    />
  );
}
