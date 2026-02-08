import { redirect } from "next/navigation";
import { createClient } from "@/shared/api/supabase-server";
import { Typography } from "@/shared/ui/typography";
import { HStack } from "@/shared/ui/hstack";
import { VStack } from "@/shared/ui/vstack";
import { Button } from "@/shared/ui/button";
import { StationCard, CreateStationSheet } from "@/features/station";
import { signOut } from "@/features/auth";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // 유저 닉네임 조회
  const { data: profile } = await supabase
    .from("users")
    .select("nickname")
    .eq("id", user.id)
    .single();

  // 내 스테이션 목록 조회
  const { data: stations } = await supabase
    .from("stations")
    .select("*, station_members(count)")
    .order("created_at", { ascending: false });

  const nickname = profile?.nickname ?? "도파민러";

  return (
    <div className="flex min-h-dvh flex-col p-6">
      {/* 헤더 */}
      <HStack className="items-center justify-between">
        <Typography variant="body1" className="font-medium">
          {nickname}님
        </Typography>
        <form action={signOut}>
          <Button variant="ghost" size="sm" type="submit">
            로그아웃
          </Button>
        </form>
      </HStack>

      {/* 스테이션 리스트 */}
      <Typography variant="h2" className="mt-6">
        내 스테이션
      </Typography>

      {stations && stations.length > 0 ? (
        <VStack gap={3} className="mt-4">
          {stations.map((station) => {
            const memberCount =
              (station.station_members as unknown as { count: number }[])?.[0]
                ?.count ?? 0;
            return (
              <StationCard
                key={station.id}
                id={station.id}
                title={station.title}
                description={station.description}
                memberCount={memberCount}
              />
            );
          })}
        </VStack>
      ) : (
        <VStack
          gap={2}
          className="mt-8 flex flex-1 flex-col items-center justify-center text-center"
        >
          <span className="text-5xl">🐊</span>
          <Typography variant="body1" className="mt-4 text-zinc-400">
            아직 스테이션이 없습니다
          </Typography>
          <Typography variant="body2" className="text-zinc-500">
            친구들과 내기할 그룹을 만들어보세요!
          </Typography>
        </VStack>
      )}

      {/* FAB - 스테이션 생성 바텀시트 */}
      <CreateStationSheet />
    </div>
  );
}
