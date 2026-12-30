import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "./rules";

/** 이미 로그인한 사람은 로그인·회원가입 화면을 볼 필요가 없으므로 다음 화면으로 보냄 */
export async function redirectIfLoggedIn() {
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role ? "/projects" : "/onboarding");
}

/** 로그인 화면에 오기 직전에 보던 우리 사이트의 주소. 없으면 빈 문자열 */
export async function getPreviousPath() {
  const list = await headers();
  const referer = list.get("referer");
  if (!referer || !URL.canParse(referer)) return "";
  const url = new URL(referer);
  return url.host === list.get("host") ? safeNext(url.pathname + url.search) : "";
}

/** 지원에 필요한 프리랜서 정보를 이미 적었는지 */
export async function hasFreelancerProfile(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("freelancer_profiles").select("profile_id").eq("profile_id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return Boolean(data);
}
