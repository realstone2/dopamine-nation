import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/shared/api/supabase-server";
import { Typography } from "@/shared/ui/typography";
import { HStack } from "@/shared/ui/hstack";
import { VStack } from "@/shared/ui/vstack";
import { Button } from "@/shared/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/shared/ui/tabs";
import { ChevronLeft } from "lucide-react";
import { InviteLinkCopy, StationActions } from "@/features/station";
import { calculateMemberStats } from "@/features/dashboard/lib/calculate-stats";
import { DashboardList } from "@/features/dashboard/ui/dashboard-list";
import { ManualEntryForm } from "@/features/manual-entry/ui/manual-entry-form";
import { ShareCardList } from "@/features/share-card/ui/share-card-list";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function StationDetailPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // 스테이션 정보 조회
  const { data: station, error: stationError } = await supabase
    .from("stations")
    .select("*")
    .eq("id", id)
    .single();

  if (stationError || !station) notFound();

  // 멤버 목록
  const { data: members } = await supabase
    .from("station_members")
    .select("*, users(nickname, avatar_url)")
    .eq("station_id", id);

  const currentMember = members?.find((m) => m.user_id === user.id);
  if (!currentMember) notFound();

  const role = currentMember.role as "owner" | "member";

  // 게임 참여 기록 조회
  const { data: gameSessions } = await supabase
    .from("game_sessions")
    .select("id")
    .eq("station_id", id);

  const sessionIds = gameSessions?.map((s) => s.id) ?? [];

  let gameParticipants: {
    user_id: string;
    result: "win" | "lose";
    dopamine_change: number | null;
  }[] = [];

  if (sessionIds.length > 0) {
    const { data } = await supabase
      .from("game_participants")
      .select("user_id, result, dopamine_change")
      .in("session_id", sessionIds);
    gameParticipants = (data ?? []) as typeof gameParticipants;
  }

  // 수동 입력 기록 조회
  const { data: manualEntries } = await supabase
    .from("manual_entries")
    .select("from_user, to_user, amount")
    .eq("station_id", id);

  // 멤버 통계 계산
  const memberInputs = (members ?? []).map((m) => ({
    user_id: m.user_id,
    role: m.role as "owner" | "member",
    users: m.users as { nickname: string; avatar_url: string | null } | null,
  }));

  const stats = calculateMemberStats(
    memberInputs,
    gameParticipants,
    (manualEntries ?? []).map((e) => ({
      from_user: e.from_user,
      to_user: e.to_user,
      amount: e.amount,
    }))
  );

  // 멤버 리스트 (for manual entry form)
  const memberList = (members ?? []).map((m) => {
    const u = m.users as { nickname: string; avatar_url: string | null } | null;
    return {
      userId: m.user_id,
      nickname: u?.nickname ?? "알 수 없음",
      avatarUrl: u?.avatar_url ?? null,
    };
  });

  return (
    <div className="flex min-h-dvh flex-col p-6">
      {/* 헤더 */}
      <HStack className="items-center justify-between">
        <HStack gap={2} className="items-center">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <VStack gap={1}>
            <Typography variant="h2">{station.title}</Typography>
            {station.description && (
              <Typography variant="caption" className="text-zinc-400">
                {station.description}
              </Typography>
            )}
          </VStack>
        </HStack>
        <StationActions stationId={id} role={role} />
      </HStack>

      {/* 초대 링크 복사 */}
      <div className="mt-4">
        <InviteLinkCopy inviteCode={station.invite_code} />
      </div>

      {/* 탭 */}
      <Tabs defaultValue="dashboard" className="mt-6 flex-1">
        <TabsList className="w-full">
          <TabsTrigger value="dashboard" className="flex-1">
            대시보드
          </TabsTrigger>
          <TabsTrigger value="game" className="flex-1">
            게임
          </TabsTrigger>
          <TabsTrigger value="tease" className="flex-1">
            놀림카드
          </TabsTrigger>
        </TabsList>

        {/* 대시보드 탭 */}
        <TabsContent value="dashboard">
          <VStack gap={6} className="mt-4">
            <DashboardList
              stats={stats}
              memberCount={members?.length ?? 0}
            />

            <ManualEntryForm
              stationId={id}
              currentUserId={user.id}
              members={memberList}
            />
          </VStack>
        </TabsContent>

        {/* 게임 탭 */}
        <TabsContent value="game">
          <VStack gap={4} className="mt-4">
            <Typography variant="h3">게임하기</Typography>
            <div className="grid grid-cols-2 gap-4">
              <Link href={`/stations/${id}/game/crocodile`}>
                <div className="flex flex-col items-center gap-2 rounded-lg border border-zinc-800 p-6 transition-colors hover:bg-zinc-900/50">
                  <span className="text-4xl">🐊</span>
                  <Typography variant="h4">악어이빨</Typography>
                  <Typography
                    variant="caption"
                    className="text-center text-zinc-400"
                  >
                    차례대로 이빨을 눌러서 승부!
                  </Typography>
                </div>
              </Link>
              <Link href={`/stations/${id}/game/random-pick`}>
                <div className="flex flex-col items-center gap-2 rounded-lg border border-zinc-800 p-6 transition-colors hover:bg-zinc-900/50">
                  <span className="text-4xl">🎰</span>
                  <Typography variant="h4">랜덤뽑기</Typography>
                  <Typography
                    variant="caption"
                    className="text-center text-zinc-400"
                  >
                    참여자 중 랜덤으로 1명 선정!
                  </Typography>
                </div>
              </Link>
            </div>
          </VStack>
        </TabsContent>

        {/* 놀림카드 탭 */}
        <TabsContent value="tease">
          <div className="mt-4">
            <ShareCardList
              stats={stats}
              stationId={id}
              stationTitle={station.title}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
