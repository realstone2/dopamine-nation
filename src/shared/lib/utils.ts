import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDopamine(amount: number): string {
  if (amount === 0) return "0";
  const formatted = Math.abs(amount).toLocaleString("ko-KR");
  return amount > 0 ? `+${formatted}` : `-${formatted}`;
}
