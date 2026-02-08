"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/shared/api/supabase-server";
import type { GameTypeSlug } from "@/shared/api/types";

interface CompleteGameInput {
  stationId: string;
  gameType: GameTypeSlug;
  betAmount: number;
  results: { userId: string; result: "win" | "lose"; dopamineChange: number }[];
}

export async function completeGame(input: CompleteGameInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("인증이 필요합니다");

  // game_type id 조회
  const { data: gameType } = await supabase
    .from("game_types")
    .select("id")
    .eq("slug", input.gameType)
    .single();

  if (!gameType) throw new Error("게임 타입을 찾을 수 없습니다");

  // game_session 생성
  const { data: session, error: sessionError } = await supabase
    .from("game_sessions")
    .insert({
      station_id: input.stationId,
      game_type_id: gameType.id,
      bet_amount: input.betAmount,
      created_by: user.id,
    })
    .select()
    .single();

  if (sessionError) throw new Error("게임 세션 생성에 실패했습니다");

  // game_participants 일괄 삽입
  const participants = input.results.map((r) => ({
    session_id: session.id,
    user_id: r.userId,
    result: r.result,
    dopamine_change: r.dopamineChange,
  }));

  const { error: participantError } = await supabase
    .from("game_participants")
    .insert(participants);

  if (participantError) {
    await supabase.from("game_sessions").delete().eq("id", session.id);
    throw new Error("게임 결과 저장에 실패했습니다");
  }

  revalidatePath(`/stations/${input.stationId}`);
  return { sessionId: session.id };
}
