import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** 이메일 인증 링크(나중에는 소셜 로그인도)를 거쳐 돌아오는 주소. 역할을 이미 고른 사람은 /onboarding이 목록으로 보냄 */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/onboarding", request.url));
  }
  return NextResponse.redirect(new URL("/login?error=link", request.url));
}
