import { NextResponse } from "next/server";
import { createClient } from "@/shared/api/supabase-server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  // 카카오 프로필에서 닉네임/아바타 추출 → users 테이블 upsert
  const user = data.user;
  const metadata = user.user_metadata;
  const nickname =
    metadata?.full_name ||
    metadata?.name ||
    metadata?.preferred_username ||
    "도파민러";
  const avatarUrl = metadata?.avatar_url || metadata?.picture || null;

  await supabase.from("users").upsert(
    {
      id: user.id,
      nickname,
      avatar_url: avatarUrl,
    },
    { onConflict: "id" }
  );

  const redirectTo = searchParams.get("redirect") || "/";
  return NextResponse.redirect(`${origin}${redirectTo}`);
}
