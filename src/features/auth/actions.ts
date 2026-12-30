"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { SIDO } from "@/features/projects/format";
import { getViewer } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { BIO_MAX, checkName, checkRole, countChars, PASSWORD_MIN, safeNext } from "./rules";

export type AuthState = {
  email: string;
  errors: { email?: string; password?: string; confirm?: string };
  error?: string;
  /** 이메일 인증이 켜져 있을 때, 인증 메일을 보냈다는 안내 */
  notice?: string;
};

export type OnboardingState = {
  errors: Partial<Record<"role" | "display_name" | "categories" | "regions" | "desired_pay" | "bio", string>>;
  error?: string;
};

const text = (formData: FormData, name: string) => String(formData.get(name) ?? "").replace(/\r\n/g, "\n").trim();
const isEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** 입력칸 하나의 문제가 아닐 때 보여 줄 문구 */
function commonError(code?: string) {
  if (code?.startsWith("over_")) return "요청이 너무 많았어요. 잠시 뒤 다시 시도해 주세요.";
  return "처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.";
}

export async function login(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  const errors: AuthState["errors"] = {};
  if (!isEmail(email)) errors.email = "이메일 주소를 확인해 주세요.";
  if (!password) errors.password = "비밀번호를 입력해 주세요.";
  if (Object.keys(errors).length) return { email, errors };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") return { email, errors: { password: "이메일 또는 비밀번호가 맞지 않아요." } };
    if (error.code === "email_not_confirmed") return { email, errors: { email: "이메일 인증이 아직 안 됐어요. 받은 메일의 링크를 눌러 주세요." } };
    return { email, errors: {}, error: commonError(error.code) };
  }

  const { data: profile } = await supabase.from("profiles").select("id").eq("id", data.user.id).maybeSingle();
  revalidatePath("/", "layout"); // 상단 메뉴를 로그인 상태로 바꿈
  redirect(profile ? safeNext(formData.get("next")) || "/projects" : "/onboarding");
}

export async function signup(_: AuthState, formData: FormData): Promise<AuthState> {
  const email = text(formData, "email");
  const password = String(formData.get("password") ?? "");
  const errors: AuthState["errors"] = {};
  if (!isEmail(email)) errors.email = "이메일 주소를 확인해 주세요.";
  if (password.length < PASSWORD_MIN) errors.password = `비밀번호를 ${PASSWORD_MIN}자 이상으로 정해 주세요.`;
  else if (password !== formData.get("confirm")) errors.confirm = "비밀번호가 서로 달라요.";
  if (Object.keys(errors).length) return { email, errors };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback` },
  });
  // 이메일 인증이 켜져 있으면 이미 가입된 이메일도 오류 없이 identities가 빈 채로 옴
  if (error?.code === "user_already_exists" || error?.code === "email_exists" || (data.user && !data.session && !data.user.identities?.length)) {
    return { email, errors: { email: "이미 가입된 이메일이에요. 로그인해 주세요." } };
  }
  if (error?.code === "weak_password") return { email, errors: { password: "더 복잡한 비밀번호로 정해 주세요." } };
  if (error?.code === "email_address_invalid") return { email, errors: { email: "사용할 수 없는 이메일 주소예요." } };
  if (error) return { email, errors: {}, error: commonError(error.code) };
  if (!data.session) return { email, errors: {}, notice: `${email}로 인증 메일을 보냈어요. 메일의 링크를 누르면 가입이 이어집니다.` };

  revalidatePath("/", "layout");
  redirect("/onboarding");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}

/** 역할과 이름을 저장하고, 프리랜서면 활동 정보까지 저장. 권한은 DB의 RLS가 한 번 더 검사 */
export async function saveOnboarding(_: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  // 역할은 한 번 저장하면 바꿀 수 없으므로, 이미 있으면 그 값을 씀
  const role = viewer.role ?? text(formData, "role");
  const displayName = text(formData, "display_name");
  const categories = Object.keys(CATEGORY_LABEL).filter((key) => formData.getAll("categories").includes(key));
  const regions = SIDO.filter((sido) => formData.getAll("regions").includes(sido));
  const payText = text(formData, "desired_pay").replace(/[,원\s]/g, "");
  const pay = payText ? Number(payText) : null;
  const bio = text(formData, "bio");

  const errors: OnboardingState["errors"] = {};
  if (!viewer.role) {
    errors.role = checkRole(role);
    errors.display_name = checkName(displayName);
  }
  if (role === "freelancer") {
    if (!categories.length) errors.categories = "분야를 1개 이상 골라 주세요.";
    if (!regions.length) errors.regions = "활동 지역을 1곳 이상 골라 주세요.";
    if (pay !== null && (!Number.isInteger(pay) || pay < 1 || pay > 2147483647)) errors.desired_pay = "희망 금액을 1원 이상의 숫자로 적어 주세요.";
    if (countChars(bio) > BIO_MAX) errors.bio = `소개를 ${BIO_MAX.toLocaleString("ko-KR")}자 안으로 적어 주세요.`;
  }
  if (Object.values(errors).some(Boolean)) return { errors };

  const supabase = await createClient();
  const failed = { errors: {}, error: "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  if (!viewer.role) {
    const { error } = await supabase.from("profiles").insert({ id: viewer.id, role, display_name: displayName });
    if (error) return failed;
  }
  if (role === "freelancer") {
    const { error } = await supabase.from("freelancer_profiles").insert({ profile_id: viewer.id, categories, regions, desired_pay: pay, bio: bio || null });
    if (error && error.code !== "23505") { // 23505: 이미 저장됨 (버튼을 두 번 누른 경우)
      revalidatePath("/onboarding"); // 역할은 저장됐으므로 활동 정보만 다시 받음
      return failed;
    }
  }

  revalidatePath("/", "layout");
  redirect("/projects");
}
