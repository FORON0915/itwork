"use client";

import { useActionState, useState } from "react";
import { buttonStyle } from "@/components/ui";
import { cancelProject } from "../actions";

/** 프로젝트 취소. 누르면 한 번 더 물어봄 */
export function CancelButton({ id }: { id: string }) {
  const [asking, setAsking] = useState(false);
  const [error, action, pending] = useActionState(() => cancelProject(id), "");

  if (!asking) {
    return <button type="button" onClick={() => setAsking(true)} className={buttonStyle.secondary}>프로젝트 취소</button>;
  }
  return (
    <form action={action} className="rounded-lg border border-neutral-300 p-5">
      <p className="font-bold">프로젝트를 취소할까요?</p>
      <p className="mt-2 text-sm text-neutral-600">검토 중인 지원서는 모두 거절되고 지원자에게 알림이 갑니다. 취소한 프로젝트는 다시 열 수 없어요.</p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={() => setAsking(false)} className={buttonStyle.secondary}>돌아가기</button>
        <button disabled={pending} className={buttonStyle.primary}>프로젝트 취소</button>
      </div>
      <p role="alert" className="mt-2 text-red-700">{error}</p>
    </form>
  );
}
