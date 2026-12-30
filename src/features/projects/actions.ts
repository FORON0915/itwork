"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CATEGORY_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { parseKst, SIDO } from "./format";

const FIELDS = [
  "title", "category", "event_start_at", "event_end_at",
  "region_sido", "region_sigungu", "venue_name", "budget", "description",
] as const;

export type ProjectValues = Record<(typeof FIELDS)[number], string>;
export type FormState = { error: string; values: ProjectValues };

/** 등록(id가 null)과 수정을 함께 처리. 권한은 DB의 RLS가 한 번 더 검사 */
export async function saveProject(id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const values = Object.fromEntries(
    FIELDS.map((name) => [name, String(formData.get(name) ?? "").trim()]),
  ) as ProjectValues;
  const fail = (error: string) => ({ error, values });

  const start = parseKst(values.event_start_at);
  const end = parseKst(values.event_end_at);
  const budget = Number(values.budget);

  if (!values.title || values.title.length > 100) return fail("제목을 100자 안으로 적어 주세요.");
  if (!Object.hasOwn(CATEGORY_LABEL, values.category)) return fail("카테고리를 골라 주세요.");
  if (!start || !end) return fail("행사 시작과 끝 시간을 골라 주세요.");
  if (start <= new Date()) return fail("행사 시작은 지금보다 뒤여야 합니다.");
  if (end <= start) return fail("행사 끝은 시작보다 뒤여야 합니다.");
  if (!SIDO.includes(values.region_sido) || !values.region_sigungu) return fail("지역을 채워 주세요.");
  if (!Number.isInteger(budget) || budget < 1 || budget > 2147483647) return fail("예산을 1원 이상의 숫자로 적어 주세요.");
  if (!values.description || values.description.length > 5000) return fail("설명을 5,000자 안으로 적어 주세요.");

  const row = {
    ...values,
    event_start_at: start.toISOString(),
    event_end_at: end.toISOString(),
    venue_name: values.venue_name || null,
    budget,
  };
  const supabase = await createClient();
  const table = supabase.from("projects");
  const { data, error } = await (id ? table.update(row).eq("id", id) : table.insert(row)).select("id").maybeSingle();
  // 권한이 없는 수정은 오류 없이 0건으로 끝나므로 data도 확인
  if (error || !data) return fail("저장하지 못했습니다. 의뢰인으로 로그인했는지, 모집중인지 확인해 주세요.");

  revalidatePath("/projects");
  redirect(`/projects/${data.id}`);
}

/** 지원서가 없으면 삭제. 있으면 DB가 막으므로 취소로 안내 */
export async function deleteProject(id: string): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").delete().eq("id", id).select("id");
  if (error?.code === "23503") return "방금 지원자가 생겨 삭제할 수 없습니다. 새로고침한 뒤 모집을 취소해 주세요.";
  if (error || !data.length) return "삭제하지 못했습니다. 모집중인 내 프로젝트만 삭제할 수 있습니다.";

  revalidatePath("/projects");
  redirect("/projects");
}

/** 모집 취소. 대기 중 지원서 거절과 알림은 DB가 자동으로 처리 */
export async function cancelProject(id: string): Promise<string> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("projects").update({ status: "cancelled" }).eq("id", id).select("id");
  if (error || !data.length) return "취소하지 못했습니다. 모집중인 내 프로젝트만 취소할 수 있습니다.";

  revalidatePath("/projects");
  redirect(`/projects/${id}`);
}
