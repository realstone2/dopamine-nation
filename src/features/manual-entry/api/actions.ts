"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/shared/api/supabase-server";

interface CreateManualEntryInput {
  stationId: string;
  counterpartId: string;
  amount: number;
  direction: "give" | "receive";
  description?: string;
}

export async function createManualEntry(input: CreateManualEntryInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("인증이 필요합니다");

  if (input.amount <= 0) throw new Error("금액은 0보다 커야 합니다");

  const fromUser = input.direction === "give" ? user.id : input.counterpartId;
  const toUser = input.direction === "give" ? input.counterpartId : user.id;

  const { error } = await supabase.from("manual_entries").insert({
    station_id: input.stationId,
    from_user: fromUser,
    to_user: toUser,
    amount: input.amount,
    description: input.description || null,
    created_by: user.id,
  });

  if (error) throw new Error("도파민 기록에 실패했습니다");

  revalidatePath(`/stations/${input.stationId}`);
}
