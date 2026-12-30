import "server-only";
import { cache } from "react";
import { APPLICATION_STATUS_LABEL, CATEGORY_LABEL, CONTRACT_STATUS_LABEL, PROJECT_STATUS_LABEL, ROLE_LABEL } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { parseKst, SIDO, sigunguOf } from "./format";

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
  created_at: string;
};

export type ProjectFilter = {
  category: string;
  region: string;
  from: string;
  to: string;
  status: string;
  minBudget: string;
};

const PAGE_SIZE = 12;

/**
 * 행사일이 빠른 순서로 12개씩 page번째까지. 잘못된 조건은 무시.
 * 상태를 안 고르면 모집중이고, 모집중은 아직 시작하지 않은 행사만
 */
export async function getProjects(filter: ProjectFilter, page: number) {
  const supabase = await createClient();
  const status = Object.hasOwn(PROJECT_STATUS_LABEL, filter.status) ? filter.status : "open";
  let query = supabase
    .from("projects")
    .select("*", { count: "exact" })
    .eq("status", status)
    .order("event_start_at")
    .order("id")
    .limit(page * PAGE_SIZE);

  const from = parseKst(`${filter.from}T00:00`);
  const to = parseKst(`${filter.to}T00:00`);
  const minBudget = Number(filter.minBudget);
  const [sido, ...rest] = filter.region.split(" ");
  const sigungu = rest.join(" ");

  if (status === "open") query = query.gt("event_start_at", new Date().toISOString());
  if (Object.hasOwn(CATEGORY_LABEL, filter.category)) query = query.eq("category", filter.category);
  if (SIDO.includes(sido)) query = query.eq("region_sido", sido);
  if (sigunguOf(sido).includes(sigungu)) query = query.eq("region_sigungu", sigungu);
  if (from) query = query.gte("event_start_at", from.toISOString());
  if (to) query = query.lt("event_start_at", new Date(to.getTime() + 24 * 60 * 60 * 1000).toISOString());
  if (Number.isInteger(minBudget) && minBudget > 0 && minBudget <= 2147483647) query = query.gte("budget", minBudget);

  const { data, count, error } = await query;
  if (error) throw error;
  return { projects: data as Project[], total: count ?? 0 };
}

/** 내가 올린 프로젝트 전부, 행사일이 늦은 것부터. 지원자 수와 계약을 함께 */
export async function getMyProjects(clientId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*, applications(count), contracts(id, status)")
    .eq("client_id", clientId)
    .order("event_start_at", { ascending: false })
    .order("id");
  if (error) throw error;
  return data as (Project & {
    applications: { count: number }[];
    contracts: { id: string; status: keyof typeof CONTRACT_STATUS_LABEL }[];
  })[];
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

/** 내가 이 프로젝트에 낸 지원서의 상태. 안 냈으면 null */
export async function getMyApplicationStatus(projectId: string, userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .select("status")
    .eq("project_id", projectId)
    .eq("freelancer_id", userId)
    .maybeSingle();
  if (error) throw error;
  return (data?.status ?? null) as keyof typeof APPLICATION_STATUS_LABEL | null;
}

/** 이 프로젝트의 살아 있는 계약. 당사자만 조회됨(RLS) */
export async function getContractId(projectId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contracts")
    .select("id")
    .eq("project_id", projectId)
    .neq("status", "cancelled")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data?.id ?? null) as string | null;
}

/** 지금 보는 사람. 로그인 전이면 null, 역할을 아직 안 골랐으면 role이 null */
export const getViewer = cache(async () => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null;
  const id = auth.claims.sub;
  const { data, error } = await supabase.from("profiles").select("role").eq("id", id).maybeSingle();
  if (error) throw error;
  return { id, role: (data?.role ?? null) as keyof typeof ROLE_LABEL | null };
});
