import "server-only";
import type { Me } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isUuid } from "./rules";
import type { Application, Category, Contract, Payment, Project, Review } from "./types";

const PROJECT_COLUMNS =
  "id, client_id, title, category, event_start_at, event_end_at, region_sido, region_sigungu, venue_name, budget, status";
const APPLICATION_COLUMNS = "id, project_id, freelancer_id, message, proposed_pay, status, created_at";
const CONTRACT_COLUMNS = "id, project_id, application_id, client_id, freelancer_id, amount, status, created_at";

/** 조회 실패를 빈 목록으로 보이지 않게 error.tsx로 넘김 */
function must<T>({ data, error }: { data: T; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data;
}

export async function getProject(id: string): Promise<Project | null> {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  return must(await supabase.from("projects").select(PROJECT_COLUMNS).eq("id", id).maybeSingle()) as Project | null;
}

async function getProjectMap(ids: string[]) {
  const map = new Map<string, Project>();
  if (ids.length === 0) return map;
  const supabase = await createClient();
  const rows = must(await supabase.from("projects").select(PROJECT_COLUMNS).in("id", [...new Set(ids)])) as Project[];
  rows.forEach((row) => map.set(row.id, row));
  return map;
}

async function getNameMap(ids: string[]) {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  const supabase = await createClient();
  const rows = must(await supabase.from("profiles").select("id, display_name").in("id", [...new Set(ids)])) as {
    id: string;
    display_name: string;
  }[];
  rows.forEach((row) => map.set(row.id, row.display_name));
  return map;
}

/** 지원하기 화면: 프리랜서 프로필이 있는지, 이미 지원했는지 */
export async function getApplyState(projectId: string, me: Me) {
  const supabase = await createClient();
  const [profile, application] = await Promise.all([
    supabase.from("freelancer_profiles").select("profile_id").eq("profile_id", me.id).maybeSingle(),
    supabase.from("applications").select("id, status").eq("project_id", projectId).eq("freelancer_id", me.id).maybeSingle(),
  ]);
  return {
    hasProfile: must(profile) !== null,
    application: must(application) as Pick<Application, "id" | "status"> | null,
  };
}

/** 내가 낸 지원서. 의뢰인도 RLS로 자기 프로젝트의 지원서가 보이므로 freelancer_id로 한 번 더 거름 */
export async function getMyApplications(me: Me) {
  const supabase = await createClient();
  const applications = must(
    await supabase.from("applications").select(APPLICATION_COLUMNS).eq("freelancer_id", me.id).order("created_at", { ascending: false }),
  ) as Application[];
  const accepted = applications.filter((a) => a.status === "accepted").map((a) => a.id);
  const [projects, contracts] = await Promise.all([
    getProjectMap(applications.map((a) => a.project_id)),
    accepted.length
      ? supabase.from("contracts").select("id, application_id").in("application_id", accepted).then(must)
      : Promise.resolve([]),
  ]);
  const contractIds = new Map((contracts as Pick<Contract, "id" | "application_id">[]).map((c) => [c.application_id, c.id]));
  return applications.map((a) => ({ ...a, project: projects.get(a.project_id), contractId: contractIds.get(a.id) }));
}

/** 내 프로젝트에 들어온 지원서. 검토중을 먼저, 그다음 들어온 순서 */
export async function getProjectApplications(projectId: string) {
  const supabase = await createClient();
  const applications = must(
    await supabase.from("applications").select(APPLICATION_COLUMNS).eq("project_id", projectId).order("created_at"),
  ) as Application[];
  const ids = applications.map((a) => a.freelancer_id);
  const [names, profiles, ratings, contract] = await Promise.all([
    getNameMap(ids),
    ids.length
      ? supabase.from("freelancer_profiles").select("profile_id, categories").in("profile_id", ids).then(must)
      : Promise.resolve([]),
    ids.length
      ? supabase.from("profile_ratings").select("profile_id, avg_rating, review_count").in("profile_id", ids).then(must)
      : Promise.resolve([]),
    supabase.from("contracts").select("id").eq("project_id", projectId).neq("status", "cancelled").maybeSingle().then(must),
  ]);
  const categoryMap = new Map((profiles as { profile_id: string; categories: Category[] }[]).map((p) => [p.profile_id, p.categories]));
  const ratingMap = new Map(
    (ratings as { profile_id: string; avg_rating: number; review_count: number }[]).map((r) => [r.profile_id, r]),
  );
  return {
    contractId: (contract as { id: string } | null)?.id,
    applications: applications
      .map((a) => ({
        ...a,
        name: names.get(a.freelancer_id) ?? "알 수 없음",
        categories: categoryMap.get(a.freelancer_id) ?? [],
        rating: ratingMap.get(a.freelancer_id),
      }))
      .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending")),
  };
}

function counterpartId(contract: Contract, me: Me) {
  return contract.client_id === me.id ? contract.freelancer_id : contract.client_id;
}

/** 내 계약. RLS가 계약 당사자에게만 보여 줌 */
export async function getMyContracts(me: Me) {
  const supabase = await createClient();
  const contracts = must(
    await supabase.from("contracts").select(CONTRACT_COLUMNS).order("created_at", { ascending: false }),
  ) as Contract[];
  const completed = contracts.filter((c) => c.status === "completed").map((c) => c.id);
  const [projects, names, reviews] = await Promise.all([
    getProjectMap(contracts.map((c) => c.project_id)),
    getNameMap(contracts.map((c) => counterpartId(c, me))),
    completed.length
      ? supabase.from("reviews").select("contract_id").eq("reviewer_id", me.id).in("contract_id", completed).then(must)
      : Promise.resolve([]),
  ]);
  const reviewed = new Set((reviews as { contract_id: string }[]).map((r) => r.contract_id));
  return contracts.map((c) => ({
    ...c,
    project: projects.get(c.project_id),
    counterpart: names.get(counterpartId(c, me)) ?? "알 수 없음",
    isClient: c.client_id === me.id,
    reviewed: reviewed.has(c.id),
  }));
}

export async function getContract(id: string, me: Me) {
  if (!isUuid(id)) return null;
  const supabase = await createClient();
  const contract = must(await supabase.from("contracts").select(CONTRACT_COLUMNS).eq("id", id).maybeSingle()) as Contract | null;
  if (!contract) return null;
  const [project, names, payment, reviews] = await Promise.all([
    getProject(contract.project_id),
    getNameMap([contract.client_id, contract.freelancer_id]),
    supabase.from("payments").select("amount, method, approved_at").eq("contract_id", id).eq("status", "done").maybeSingle().then(must),
    supabase.from("reviews").select("reviewer_id, rating, comment").eq("contract_id", id).then(must),
  ]);
  const isClient = contract.client_id === me.id;
  const clientName = names.get(contract.client_id) ?? "알 수 없음";
  const freelancerName = names.get(contract.freelancer_id) ?? "알 수 없음";
  return {
    ...contract,
    project,
    isClient,
    clientName,
    freelancerName,
    counterpart: isClient ? freelancerName : clientName,
    payment: payment as Payment | null,
    myReview: (reviews as Review[]).find((r) => r.reviewer_id === me.id),
    receivedReview: (reviews as Review[]).find((r) => r.reviewer_id !== me.id),
  };
}
