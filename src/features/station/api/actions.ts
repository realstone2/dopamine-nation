"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/shared/api/supabase-server";

export async function createStation(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("인증이 필요합니다");

  const title = formData.get("title") as string;
  if (!title || title.trim().length === 0) {
    throw new Error("스테이션 이름을 입력해주세요");
  }
  if (title.length > 30) {
    throw new Error("스테이션 이름은 30자 이하여야 합니다");
  }

  const description = (formData.get("description") as string) || null;

  const { data: station, error: stationError } = await supabase
    .from("stations")
    .insert({ title: title.trim(), description, created_by: user.id })
    .select()
    .single();

  if (stationError) throw new Error("스테이션 생성에 실패했습니다");

  const { error: memberError } = await supabase
    .from("station_members")
    .insert({ station_id: station.id, user_id: user.id, role: "owner" });

  if (memberError) {
    // 롤백: 스테이션 삭제
    await supabase.from("stations").delete().eq("id", station.id);
    throw new Error("스테이션 생성에 실패했습니다");
  }

  revalidatePath("/");
  redirect(`/stations/${station.id}`);
}

export async function joinStation(inviteCode: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("인증이 필요합니다");

  // SECURITY DEFINER RPC로 스테이션 ID 조회
  const { data: stationId, error: rpcError } = await supabase.rpc(
    "get_station_id_by_invite_code",
    { code: inviteCode }
  );

  if (rpcError || !stationId) {
    throw new Error("유효하지 않은 초대 코드입니다");
  }

  // 이미 멤버인지 확인
  const { data: existing } = await supabase
    .from("station_members")
    .select("id")
    .eq("station_id", stationId)
    .eq("user_id", user.id)
    .single();

  if (existing) {
    redirect(`/stations/${stationId}`);
  }

  const { error: joinError } = await supabase
    .from("station_members")
    .insert({ station_id: stationId, user_id: user.id, role: "member" });

  if (joinError) throw new Error("스테이션 참여에 실패했습니다");

  revalidatePath("/");
  redirect(`/stations/${stationId}`);
}

export async function deleteStation(stationId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("인증이 필요합니다");

  // owner 확인
  const { data: membership } = await supabase
    .from("station_members")
    .select("role")
    .eq("station_id", stationId)
    .eq("user_id", user.id)
    .single();

  if (!membership || membership.role !== "owner") {
    throw new Error("방장만 삭제할 수 있습니다");
  }

  const { error } = await supabase
    .from("stations")
    .delete()
    .eq("id", stationId);

  if (error) throw new Error("스테이션 삭제에 실패했습니다");

  revalidatePath("/");
  redirect("/");
}

export async function leaveStation(stationId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("인증이 필요합니다");

  // owner 탈퇴 방지
  const { data: membership } = await supabase
    .from("station_members")
    .select("role")
    .eq("station_id", stationId)
    .eq("user_id", user.id)
    .single();

  if (!membership) throw new Error("스테이션 멤버가 아닙니다");
  if (membership.role === "owner") {
    throw new Error("방장은 스테이션을 나갈 수 없습니다");
  }

  const { error } = await supabase
    .from("station_members")
    .delete()
    .eq("station_id", stationId)
    .eq("user_id", user.id);

  if (error) throw new Error("스테이션 탈퇴에 실패했습니다");

  revalidatePath("/");
  redirect("/");
}
