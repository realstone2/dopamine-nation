import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface InlineSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeMap = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-6 w-6",
};

export function InlineSpinner({ size = "md", className }: InlineSpinnerProps) {
  return (
    <Loader2
      className={cn("animate-spin", sizeMap[size], className)}
      aria-hidden="true"
    />
  );
}
