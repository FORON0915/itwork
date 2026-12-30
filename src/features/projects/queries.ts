import "server-only";
import { CATEGORY_LABEL, PROJECT_STATUS_LABEL, ROLE_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { parseKst, SIDO } from "./format";

export type Category = keyof typeof CATEGORY_LABEL;

export type Project = {
  id: string;
  client_id: string;
  title: string;
  category: Category;
  event_start_at: string;
  event_end_at: string;
  region_sido: string;
  region_sigungu: string;
  venue_name: string | null;
  budget: number;
  description: string;
  status: keyof typeof PROJECT_STATUS_LABEL;
};

export type ProjectFilter = {
  q: string;
  category: string;
  sido: string;
  from: string;
  to: string;
  minBudget: string;
};

/** 모집중이고 아직 시작하지 않은 프로젝트를 행사가 가까운 순서로. 잘못된 조건은 무시 */
export async function getProjects(filter: ProjectFilter) {
  const supabase = await createClient();
  let query = supabase
    .from("projects")
    .select("*")
    .eq("status", "open")
    .gt("event_start_at", new Date().toISOString())
    .order("event_start_at");

  const from = parseKst(`${filter.from}T00:00`);
  const to = parseKst(`${filter.to}T00:00`);
  const minBudget = Number(filter.minBudget);

  if (filter.q) query = query.ilike("title", `%${filter.q.replace(/[\\%_]/g, "\\$&")}%`);
  if (Object.hasOwn(CATEGORY_LABEL, filter.category)) query = query.eq("category", filter.category);
  if (SIDO.includes(filter.sido)) query = query.eq("region_sido", filter.sido);
  if (from) query = query.gte("event_start_at", from.toISOString());
  if (to) query = query.lt("event_start_at", new Date(to.getTime() + 24 * 60 * 60 * 1000).toISOString());
  if (Number.isSafeInteger(minBudget) && minBudget > 0 && minBudget <= 2147483647) query = query.gte("budget", minBudget);

  const { data, error } = await query;
  if (error) throw error;
  return data as Project[];
}

/** 프로젝트 하나와 올린 사람 이름. 없으면 null */
export async function getProject(id: string) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*, client:profiles!projects_client_id_fkey(display_name)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as (Project & { client: { display_name: string } }) | null;
}

/** 지원서 수. 프로젝트를 올린 본인만 셀 수 있음(RLS) */
export async function countApplications(projectId: string) {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("applications")
    .select("id", { count: "exact", head: true })
    .eq("project_id", projectId);
  if (error) throw error;
  return count ?? 0;
}

/** 지금 보는 사람. 로그인 전이면 null, 역할을 아직 안 골랐으면 role이 null */
export async function getViewer() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null;
  const id = auth.claims.sub;
  const { data, error } = await supabase.from("profiles").select("role").eq("id", id).maybeSingle();
  if (error) throw error;
  return { id, role: (data?.role ?? null) as keyof typeof ROLE_LABEL | null };
}
