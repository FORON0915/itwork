// 화면과 서버가 함께 쓰는 규칙과 문구. DB에 접근하지 않습니다.
import { formatPeriod, formatWon } from "@/lib/format";
import type { Project } from "./types";

export const MESSAGE_MAX = 2000;
export const PAY_MAX = 100_000_000;

export type ApplyValues = { message: string; pay: string };
export type ApplyErrors = Partial<Record<keyof ApplyValues, string>>;

/** 지원 메시지 검사. 지원할 때와 고칠 때 같은 규칙을 씀 */
export function checkMessage(message: string): string | undefined {
  if (!message) return "지원 메시지를 입력해 주세요.";
  if ([...message].length > MESSAGE_MAX) return `지원 메시지는 ${MESSAGE_MAX.toLocaleString("ko-KR")}자까지 쓸 수 있어요.`;
}

export function validateApply(values: ApplyValues): { errors: ApplyErrors; message: string; pay: number } {
  const errors: ApplyErrors = {};
  const message = values.message.trim();
  const messageError = checkMessage(message);
  const payText = values.pay.replace(/[,\s]/g, "");
  const pay = /^\d+$/.test(payText) ? Number(payText) : NaN;

  if (messageError) errors.message = messageError;

  if (!payText) errors.pay = "제안 금액을 입력해 주세요.";
  else if (Number.isNaN(pay)) errors.pay = "제안 금액은 숫자만 입력해 주세요.";
  else if (pay < 1) errors.pay = "제안 금액은 1원 이상이어야 해요.";
  else if (pay > PAY_MAX) errors.pay = `제안 금액은 ${formatWon(PAY_MAX)}까지 입력할 수 있어요.`;

  return { errors, message, pay };
}

const ERROR_TEXT: Record<string, string> = {
  NOT_FOUND_OR_FORBIDDEN: "이미 처리됐거나 처리할 권한이 없는 지원서예요. 새로고침해 주세요.",
  PROJECT_NOT_OPEN: "이미 모집이 끝난 프로젝트예요. 새로고침해 주세요.",
  APPLICATION_NOT_PENDING: "이미 처리된 지원서예요. 새로고침해 주세요.",
  CONTRACT_NOT_IN_PROGRESS: "진행 중인 계약만 완료할 수 있어요. 새로고침해 주세요.",
  CONTRACT_NOT_CANCELLABLE: "결제 전인 계약만 취소할 수 있어요. 새로고침해 주세요.",
};
export const UNKNOWN_ERROR = "처리하지 못했어요. 잠시 후 다시 시도해 주세요.";

/** DB 함수가 돌려준 오류 코드를 안내 문구로 바꿈 (코드 목록은 docs/API.md) */
export function errorText(code: string) {
  return ERROR_TEXT[code] ?? UNKNOWN_ERROR;
}

export function projectPeriod(project: Project) {
  return formatPeriod(project.event_start_at, project.event_end_at);
}

export function projectRegion(project: Project) {
  return `${project.region_sido} ${project.region_sigungu}`;
}

/** 행사 시작 시각이 지났는지 */
export function isPast(iso: string) {
  return new Date(iso).getTime() <= Date.now();
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isUuid(value: string) {
  return UUID.test(value);
}
