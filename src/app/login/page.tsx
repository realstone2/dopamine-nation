import { KakaoLoginButton } from "@/features/auth";
import { Typography } from "@/shared/ui/typography";
import { VStack } from "@/shared/ui/vstack";

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6">
      <VStack gap={6} className="w-full max-w-sm items-center text-center">
        <div className="text-5xl">🐊</div>
        <Typography variant="h1">도파민의 민족</Typography>
        <Typography variant="body2" className="text-zinc-400">
          다양한 내기를 하며 도파민을 충전하는
          <br />
          당신들의 통계를 만들어드립니다
        </Typography>
        <div className="w-full pt-4">
          <KakaoLoginButton />
        </div>
      </VStack>
    </div>
  );
}
