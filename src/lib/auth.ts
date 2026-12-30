import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { ROLE_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";

export type Role = keyof typeof ROLE_LABEL;
export type Me = { id: string; role: Role };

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
