import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/shared/api/supabase-server";
import { Typography } from "@/shared/ui/typography";
import { Button } from "@/shared/ui/button";
import { ChevronLeft } from "lucide-react";
import { CrocodileGamePage } from "@/features/game/ui/crocodile-game-page";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function CrocodilePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: members } = await supabase
    .from("station_members")
    .select("*, users(nickname, avatar_url)")
    .eq("station_id", id);

  if (!members || members.length === 0) notFound();

  const currentMember = members.find((m) => m.user_id === user.id);
  if (!currentMember) notFound();

  const memberList = members.map((m) => {
    const u = m.users as { nickname: string; avatar_url: string | null } | null;
    return {
      userId: m.user_id,
      nickname: u?.nickname ?? "알 수 없음",
      avatarUrl: u?.avatar_url ?? null,
    };
  });

  return (
    <div className="flex min-h-dvh flex-col p-6">
      <div className="mb-6 flex items-center gap-2">
        <Link href={`/stations/${id}`}>
          <Button variant="ghost" size="icon">
            <ChevronLeft className="h-5 w-5" />
          </Button>
        </Link>
        <Typography variant="h2">악어이빨 게임</Typography>
      </div>
      <CrocodileGamePage
        stationId={id}
        members={memberList}
        currentUserId={user.id}
      />
    </div>
  );
}
