"use client";

import { useActionState, useId, useRef } from "react";
import { buttonStyle } from "@/components/ui";
import type { ActionState } from "../actions";

/** 되돌릴 수 없는 일을 하기 전에 한 번 더 묻는 버튼 */
export function ConfirmButton({ action, label, confirmLabel = label, title, description, variant = "secondary", className = "" }: {
  action: () => Promise<ActionState>;
  label: string;
  /** 확인 창 버튼 글자가 다를 때만 */
  confirmLabel?: string;
  title: string;
  description: string;
  variant?: keyof typeof buttonStyle;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [state, formAction, pending] = useActionState<ActionState>(async () => {
    const result = await action();
    if (!result?.error) dialog.current?.close();
    return result ?? {};
  }, {});
  return (
    <>
      <button type="button" className={`${buttonStyle[variant]} ${className}`} onClick={() => dialog.current?.showModal()}>{label}</button>
      <dialog ref={dialog} aria-labelledby={titleId} className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-lg p-6 text-left backdrop:bg-black/40">
        <h2 id={titleId} className="font-bold">{title}</h2>
        <p className="mt-2 text-sm break-keep text-neutral-700">{description}</p>
        <div role="alert">{state.error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-red-800">{state.error}</p>}</div>
        <form action={formAction} className="mt-6 flex justify-end gap-2">
          <button type="button" disabled={pending} className={buttonStyle.secondary} onClick={() => dialog.current?.close()}>돌아가기</button>
          <button disabled={pending} className={buttonStyle.primary}>{pending ? "처리 중" : confirmLabel}</button>
        </form>
      </dialog>
    </>
  );
}
