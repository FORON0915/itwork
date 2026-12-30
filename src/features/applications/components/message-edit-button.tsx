"use client";

import { useActionState, useId, useRef } from "react";
import { buttonStyle } from "@/components/ui";
import { updateMessageAction, type ActionState } from "../actions";
import { MessageField } from "./message-field";

type State = ActionState & { draft: string; version: number };

/** 검토중인 지원서의 메시지를 고치는 창. 저장에 실패하면 쓰던 글을 남겨 둠 */
export function MessageEditButton({ applicationId, message }: { applicationId: string; message: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (prev, formData) => {
      const draft = String(formData.get("message") ?? "");
      const { error } = await updateMessageAction(applicationId, draft);
      if (!error) dialog.current?.close();
      return { error, draft, version: prev.version + 1 };
    },
    { draft: message, version: 0 },
  );
  return (
    <>
      <button type="button" className={buttonStyle.secondary} onClick={() => dialog.current?.showModal()}>메시지 수정</button>
      <dialog ref={dialog} aria-labelledby={`${id}-title`} className="m-auto w-[min(34rem,calc(100%-2rem))] rounded-lg p-6 text-left backdrop:bg-black/40">
        <h2 id={`${id}-title`} className="mb-4 font-bold">메시지 수정</h2>
        <form action={formAction} noValidate>
          <MessageField key={state.version} id={`${id}-message`} defaultValue={state.draft} error={state.error} />
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" disabled={pending} className={buttonStyle.secondary} onClick={() => dialog.current?.close()}>돌아가기</button>
            <button disabled={pending} className={buttonStyle.primary}>{pending ? "저장하는 중" : "저장"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
