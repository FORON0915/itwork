"use client";

import { useActionState, useState } from "react";
import { cancelProject, deleteProject } from "../actions";

/** 지원자가 없으면 삭제, 있으면 모집 취소. 누르면 한 번 더 물어봄 */
export function RemoveButton({ id, hasApplications }: { id: string; hasApplications: boolean }) {
  const [asking, setAsking] = useState(false);
  const run = hasApplications ? cancelProject : deleteProject;
  const [error, action, pending] = useActionState(() => run(id), "");
  const label = hasApplications ? "모집 취소" : "삭제";

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="w-full rounded-lg border border-red-700 px-4 py-2.5 text-red-700">
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="space-y-3">
      <p>{hasApplications ? "모집을 취소할까요? 기다리던 지원자에게 알림이 갑니다." : "정말 삭제할까요? 되돌릴 수 없습니다."}</p>
      <div className="grid grid-cols-2 gap-2">
        <button disabled={pending} className="rounded-lg bg-red-700 px-4 py-2.5 text-white disabled:opacity-60">네, {label}</button>
        <button type="button" onClick={() => setAsking(false)} className="rounded-lg border border-neutral-400 px-4 py-2.5">아니요</button>
      </div>
      <p role="alert" className="text-red-700">{error}</p>
    </form>
  );
}
