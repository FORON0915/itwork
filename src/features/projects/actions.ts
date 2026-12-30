"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CATEGORY_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { parseKst, SIDO, sigunguOf, toKstInput } from "./format";
import { countApplications, getProject } from "./queries";

const FIELDS = [
  "title", "category", "event_start_at", "event_end_at",
  "region_sido", "region_sigungu", "venue_name", "budget", "description",
] as const;

export type ProjectValues = Record<(typeof FIELDS)[number], string>;
export type FieldErrors = Partial<Record<keyof ProjectValues, string>>;
export type FormState = { error: string; errors: FieldErrors; values: ProjectValues; tries: number };

/** 등록(id가 null)과 수정을 함께 처리. 권한은 DB의 RLS가 한 번 더 검사 */
export async function saveProject(id: string | null, prev: FormState, formData: FormData): Promise<FormState> {
  const values = Object.fromEntries(
    FIELDS.map((name) => [name, String(formData.get(name) ?? "").replace(/\r\n/g, "\n").trim()]),
  ) as ProjectValues;
  values.budget = values.budget.replace(/[,원\s]/g, "");
  const fail = (errors: FieldErrors, error = "") => ({ error, errors, values, tries: prev.tries + 1 });
  const saveFailed = () => fail({}, "저장하지 못했습니다. 의뢰인으로 로그인했는지, 모집중인지 확인해 주세요.");

  // 지원자가 한 명이라도 있으면 일시·예산은 원래 값 그대로
  let locked = false;
  if (id) {
    const current = await getProject(id);
    if (!current) return saveFailed();
    if ((await countApplications(id)) > 0) {
      locked = true;
      const original = {
        event_start_at: toKstInput(new Date(current.event_start_at)),
        event_end_at: toKstInput(new Date(current.event_end_at)),
        budget: String(current.budget),
      };
      // 잠긴 칸은 보내지지 않음. 다른 값이 왔다면 화면을 연 뒤에 지원자가 생긴 것
      const changed = Object.entries(original).some(([name, value]) => formData.has(name) && String(formData.get(name)).replace(/[,원\s]/g, "") !== value.replace(/\s/g, ""));
      Object.assign(values, original);
      if (changed) return fail({}, "방금 지원자가 생겨 일시와 예산은 바꿀 수 없어요. 확인하고 다시 저장해 주세요.");
    }
  }

  const start = parseKst(values.event_start_at);
  const end = parseKst(values.event_end_at);
  const budget = Number(values.budget);
  const errors: FieldErrors = {};

  if (!values.title || values.title.length > 100) errors.title = "제목을 1~100자로 적어 주세요.";
  if (!Object.hasOwn(CATEGORY_LABEL, values.category)) errors.category = "분야를 골라 주세요.";
  if (!locked) {
    if (!start) errors.event_start_at = "행사 시작 날짜와 시간을 골라 주세요.";
    else if (start <= new Date()) errors.event_start_at = "행사 시작은 지금보다 뒤여야 해요.";
    if (!end) errors.event_end_at = "행사 종료 날짜와 시간을 골라 주세요.";
    else if (start && end <= start) errors.event_end_at = "행사 종료는 시작보다 뒤여야 해요.";
    if (!Number.isInteger(budget) || budget < 1 || budget > 2147483647) errors.budget = "예산을 1원 이상의 숫자로 적어 주세요.";
  }
  if (!SIDO.includes(values.region_sido)) errors.region_sido = "시·도를 골라 주세요.";
  if (!sigunguOf(values.region_sido).includes(values.region_sigungu)) errors.region_sigungu = "시·군·구를 골라 주세요.";
  if (!values.description || values.description.length > 5000) errors.description = "상세 내용을 1~5,000자로 적어 주세요.";
  if (Object.keys(errors).length) return fail(errors);

  const { title, category, region_sido, region_sigungu, description } = values;
  const row = { title, category, region_sido, region_sigungu, description, venue_name: values.venue_name || null };
  const full = { ...row, event_start_at: start?.toISOString(), event_end_at: end?.toISOString(), budget };
  const supabase = await createClient();
  const table = supabase.from("projects");
  const { data, error } = await (id ? table.update(locked ? row : full).eq("id", id) : table.insert(full)).select("id").maybeSingle();
  // 권한이 없는 수정은 오류 없이 0건으로 끝나므로 data도 확인
  if (error || !data) return saveFailed();

  revalidatePath("/projects");
  redirect(`/projects/${data.id}`);
}

/** 모집 취소. 대기 중 지원서 거절과 알림은 DB가 자동으로 처리 */
export async function cancelProject(id: string): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").update({ status: "cancelled" }).eq("id", id).select("id");
  if (error || !data.length) return "취소하지 못했습니다. 모집중인 내 프로젝트만 취소할 수 있습니다.";

  revalidatePath("/projects");
  redirect(`/projects/${id}`);
}
