import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { ROLE_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export type Role = keyof typeof ROLE_LABEL;
export type Me = { id: string; role: Role };

/** 지금 보는 사람. 로그인 전이면 null, 역할을 아직 안 골랐으면 role이 null. 다른 화면으로 보내지 않음 */
export const getViewer = cache(async (): Promise<{ id: string; role: Role | null } | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (!id) return null;
  const { data: profile, error } = await supabase.from("profiles").select("role").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return { id, role: (profile?.role ?? null) as Role | null };
});

/** 로그인한 사람. 비로그인은 로그인으로, 역할을 아직 안 고른 사람은 가입 마무리로 보냄 */
export const requireMe = cache(async (): Promise<Me> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims.sub;
  if (!id) redirect("/login");
  const { data: profile, error } = await supabase.from("profiles").select("id, role").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!profile) redirect("/onboarding");
  return profile as Me;
});
