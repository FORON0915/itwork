"use client";

import { useActionState, useId, useRef } from "react";
import type { ActionState } from "../actions";
import { buttonStyle } from "./ui";

/** 되돌릴 수 없는 일을 하기 전에 한 번 더 묻는 버튼 */
export function ConfirmButton({ action, label, title, description, variant = "secondary" }: {
  action: () => Promise<ActionState>;
  label: string;
  title: string;
  description: string;
  variant?: keyof typeof buttonStyle;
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
      <button type="button" className={buttonStyle[variant]} onClick={() => dialog.current?.showModal()}>{label}</button>
      <dialog ref={dialog} aria-labelledby={titleId} className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl p-6 text-left backdrop:bg-black/40">
        <h2 id={titleId} className="text-lg font-bold">{title}</h2>
        <p className="mt-2 break-keep text-neutral-700">{description}</p>
        <div role="alert">{state.error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-red-800">{state.error}</p>}</div>
        <form action={formAction} className="mt-6 flex justify-end gap-2">
          <button type="button" disabled={pending} className={buttonStyle.secondary} onClick={() => dialog.current?.close()}>돌아가기</button>
          <button disabled={pending} className={buttonStyle.primary}>{pending ? "처리 중" : label}</button>
        </form>
      </dialog>
    </>
  );
}
