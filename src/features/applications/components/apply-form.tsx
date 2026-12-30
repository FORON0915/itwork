"use client";

import { useActionState } from "react";
import { applyAction, type ApplyState } from "../actions";
import { MESSAGE_MAX } from "../rules";
import { buttonStyle } from "./ui";

const initial: ApplyState = { values: { message: "", pay: "" }, errors: {} };
const field = "mt-2 w-full rounded-lg border border-neutral-400 px-3 py-2.5 aria-invalid:border-red-600";

export function ApplyForm({ projectId }: { projectId: string }) {
  const [state, action, pending] = useActionState(applyAction.bind(null, projectId), initial);
  const { values, errors, error } = state;
  return (
    <form action={action} noValidate className="space-y-6">
      <div role="alert">{error && <p className="rounded-lg bg-red-50 px-4 py-3 text-red-800">{error}</p>}</div>

      <div>
        <label htmlFor="message" className="font-medium">지원 메시지</label>
        <p id="message-help" className="text-sm text-neutral-600">경력과 가능한 곡, 준비할 장비 등을 적어 주세요. 최대 {MESSAGE_MAX.toLocaleString("ko-KR")}자</p>
        <textarea
          id="message" name="message" rows={7} defaultValue={values.message}
          aria-invalid={!!errors.message} aria-describedby="message-help message-error" className={field}
        />
        <p id="message-error" className="mt-1 text-sm text-red-700">{errors.message}</p>
      </div>

      <div>
        <label htmlFor="pay" className="font-medium">제안 금액 (원)</label>
        <p id="pay-help" className="text-sm text-neutral-600">수락되면 이 금액으로 계약해요. 지원한 뒤에는 바꿀 수 없어요.</p>
        <input
          id="pay" name="pay" inputMode="numeric" autoComplete="off" defaultValue={values.pay}
          aria-invalid={!!errors.pay} aria-describedby="pay-help pay-error" className={`${field} sm:max-w-xs`}
        />
        <p id="pay-error" className="mt-1 text-sm text-red-700">{errors.pay}</p>
      </div>

      <button disabled={pending} className={`${buttonStyle.primary} w-full sm:w-auto`}>{pending ? "보내는 중" : "지원하기"}</button>
    </form>
  );
}
