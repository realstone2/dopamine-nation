import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/shared/api/supabase-server";
import { createAdminClient } from "@/shared/api/supabase-admin";
import { Typography } from "@/shared/ui/typography";
import { VStack } from "@/shared/ui/vstack";
import { Card, CardContent } from "@/shared/ui/card";
import { SubmitButton } from "@/shared/ui/submit-button";
import { joinStation } from "@/features/station/api/actions";

interface Props {
  params: Promise<{ code: string }>;
}

export default async function InvitePage({ params }: Props) {
  const { code } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // 미인증 → 로그인 페이지로 (리턴 URL 포함)
  if (!user) {
    redirect(`/login?redirect=/invite/${code}`);
  }

  // Admin 클라이언트로 초대 코드 조회 (RLS 우회)
  const admin = createAdminClient();
  const { data: station } = await admin
    .from("stations")
    .select("id, title, description, station_members(count)")
    .eq("invite_code", code)
    .single();

  if (!station) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center p-6">
        <VStack gap={4} className="w-full max-w-sm items-center text-center">
          <Typography variant="h2">유효하지 않은 초대 링크</Typography>
          <Typography variant="body2" className="text-zinc-400">
            초대 링크가 만료되었거나 존재하지 않습니다.
          </Typography>
          <Link
            href="/"
            className="mt-4 text-violet-500 underline underline-offset-4"
          >
            홈으로 돌아가기
          </Link>
        </VStack>
      </div>
    );
  }

  // 이미 멤버인지 확인
  const { data: existing } = await supabase
    .from("station_members")
    .select("id")
    .eq("station_id", station.id)
    .eq("user_id", user.id)
    .single();

  if (existing) {
    redirect(`/stations/${station.id}`);
  }

  const memberCount =
    (station.station_members as unknown as { count: number }[])?.[0]?.count ?? 0;

  async function handleJoin() {
    "use server";
    await joinStation(code);
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6">
      <VStack gap={6} className="w-full max-w-sm items-center text-center">
        <span className="text-5xl">✉️</span>
        <Typography variant="h2">스테이션 초대</Typography>

        <Card className="w-full">
          <CardContent>
            <VStack gap={2}>
              <Typography variant="h3">{station.title}</Typography>
              {station.description && (
                <Typography variant="body2" className="text-zinc-400">
                  {station.description}
                </Typography>
              )}
              <Typography variant="caption" className="text-zinc-500">
                멤버 {memberCount}명
              </Typography>
            </VStack>
          </CardContent>
        </Card>

        <form action={handleJoin} className="w-full">
          <SubmitButton
            className="w-full bg-violet-500 hover:bg-violet-600"
            pendingText="참여 중..."
          >
            참여하기
          </SubmitButton>
        </form>

        <Typography variant="caption" className="text-zinc-500">
          이미 참여 중이면 자동으로 이동합니다
        </Typography>
      </VStack>
    </div>
  );
}
