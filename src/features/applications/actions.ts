"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMe } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { checkMessage, errorText, isUuid, UNKNOWN_ERROR, validateApply, type ApplyErrors, type ApplyValues } from "./rules";

export type ApplyState = { values: ApplyValues; errors: ApplyErrors; error?: string; closed?: boolean };
export type ActionState = { error?: string };

/** 지원하기. 실패하면 입력한 내용을 그대로 돌려줌 */
export async function applyAction(projectId: string, _prev: ApplyState, formData: FormData): Promise<ApplyState> {
  const values = { message: String(formData.get("message") ?? ""), pay: String(formData.get("pay") ?? "") };
  const { errors, message, pay } = validateApply(values);
  if (Object.keys(errors).length > 0) return { values, errors };
  if (!isUuid(projectId)) return { values, errors: {}, error: UNKNOWN_ERROR };

  const me = await requireMe();
  if (me.role !== "freelancer") return { values, errors: {}, error: "프리랜서 계정만 지원할 수 있어요." };

  const supabase = await createClient();
  // freelancer_id와 status는 DB 기본값이 채움
  const { error } = await supabase.from("applications").insert({ project_id: projectId, message, proposed_pay: pay });
  if (error) {
    const text: Record<string, string> = {
      "23505": "이미 지원한 프로젝트예요.",
      "23503": "프리랜서 프로필을 먼저 작성해 주세요.",
      "42501": "방금 모집이 마감됐어요.",
    };
    return { values, errors: {}, error: text[error.code] ?? UNKNOWN_ERROR, closed: error.code === "42501" };
  }
  revalidatePath("/", "layout");
  redirect("/applications?applied=1");
}

/** 검토중인 내 지원서만 바꿈. 금액은 DB 권한으로도 막혀 있음 */
async function updatePending(applicationId: string, values: { message: string } | { status: "withdrawn" }): Promise<ActionState> {
  if (!isUuid(applicationId)) return { error: UNKNOWN_ERROR };
  const me = await requireMe();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("applications")
    .update(values)
    .eq("id", applicationId)
    .eq("freelancer_id", me.id)
    .eq("status", "pending")
    .select("id");
  if (error) return { error: UNKNOWN_ERROR };
  if (data.length === 0) return { error: errorText("APPLICATION_NOT_PENDING") };
  revalidatePath("/", "layout");
  return {};
}

/** 지원 메시지 수정 */
export async function updateMessageAction(applicationId: string, text: string): Promise<ActionState> {
  const message = text.trim();
  const error = checkMessage(message);
  return error ? { error } : updatePending(applicationId, { message });
}

/** 지원 철회 */
export async function withdrawAction(applicationId: string): Promise<ActionState> {
  return updatePending(applicationId, { status: "withdrawn" });
}

type RpcName = "accept_application" | "reject_application" | "complete_contract" | "cancel_contract";

/** 상태가 바뀌는 일은 DB 함수로만 처리. 권한과 순서는 함수가 검사 */
async function callRpc(name: RpcName, id: string): Promise<{ data?: unknown; error?: string }> {
  if (!isUuid(id)) return { error: UNKNOWN_ERROR };
  await requireMe();
  const supabase = await createClient();
  const args = name.endsWith("_application") ? { p_application_id: id } : { p_contract_id: id };
  const { data, error } = await supabase.rpc(name, args);
  if (error) return { error: errorText(error.message) };
  revalidatePath("/", "layout");
  return { data };
}

/** 수락하면 나머지 자동 거절, 모집 마감, 계약 생성까지 한 번에 처리되고 계약 화면으로 이동 */
export async function acceptAction(applicationId: string): Promise<ActionState> {
  const { data, error } = await callRpc("accept_application", applicationId);
  if (error) return { error };
  redirect(`/contracts/${data}`);
}

export async function rejectAction(applicationId: string): Promise<ActionState> {
  const { error } = await callRpc("reject_application", applicationId);
  return { error };
}

export async function completeAction(contractId: string): Promise<ActionState> {
  const { error } = await callRpc("complete_contract", contractId);
  return { error };
}

export async function cancelAction(contractId: string): Promise<ActionState> {
  const { error } = await callRpc("cancel_contract", contractId);
  return { error };
}
