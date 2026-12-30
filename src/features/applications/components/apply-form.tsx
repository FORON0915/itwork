"use client";

import Link from "next/link";
import { useActionState } from "react";
import { buttonStyle } from "@/components/ui";
import { applyAction, type ApplyState } from "../actions";
import { fieldStyle, MessageField } from "./message-field";

const initial: ApplyState = { values: { message: "", pay: "" }, errors: {} };

export function ApplyForm({ projectId }: { projectId: string }) {
  const [state, action, pending] = useActionState(applyAction.bind(null, projectId), initial);
  const { values, errors, error, closed } = state;
  return (
    <form action={action} noValidate className="space-y-5">
      <div role="alert" className="empty:hidden">
        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-red-800">
            {error} {closed && <Link href="/projects" className="font-medium underline underline-offset-4">다른 프로젝트 보기</Link>}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="pay" className="text-sm font-bold">제안 금액</label>
        <input
          id="pay" name="pay" inputMode="numeric" autoComplete="off" defaultValue={values.pay} placeholder="예: 350,000"
          aria-invalid={!!errors.pay} aria-describedby="pay-help pay-error" className={fieldStyle}
        />
        <p id="pay-help" className="mt-1 text-xs text-neutral-600">지원한 뒤에는 바꿀 수 없어요. 수락되면 이 금액으로 계약합니다.</p>
        <p id="pay-error" className="mt-1 text-sm text-red-700">{errors.pay}</p>
      </div>

      <MessageField id="message" defaultValue={values.message} error={errors.message} />

      <button disabled={pending} className={`${buttonStyle.primary} w-full`}>{pending ? "보내는 중" : "지원서 보내기"}</button>
    </form>
  );
}
