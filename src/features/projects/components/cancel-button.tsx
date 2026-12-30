"use client";

import { useActionState, useRef } from "react";
import { buttonStyle } from "@/components/ui";
import { cancelProject } from "../actions";

/** 프로젝트 취소. 누르면 확인창이 뜸 */
export function CancelButton({ id }: { id: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, action, pending] = useActionState(() => cancelProject(id), "");

  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={buttonStyle.secondary}>프로젝트 취소</button>
      <dialog ref={dialog} className="m-auto w-[min(27.5rem,calc(100%-2rem))] rounded-xl p-6 text-neutral-900 backdrop:bg-black/40">
        <p className="text-lg font-bold">프로젝트를 취소할까요?</p>
        <p className="mt-3 text-sm text-neutral-600">검토 중인 지원서는 모두 거절되고 지원자에게 알림이 갑니다. 취소한 프로젝트는 다시 열 수 없어요.</p>
        <form action={action} className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => dialog.current?.close()} className={buttonStyle.secondary}>돌아가기</button>
          <button disabled={pending} className={buttonStyle.primary}>프로젝트 취소</button>
        </form>
        <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>
      </dialog>
    </>
  );
}
