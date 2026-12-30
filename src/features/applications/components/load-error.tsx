"use client";

import { buttonStyle } from "@/components/ui";

export function LoadError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="rounded-lg border border-neutral-200 px-5 py-12 text-center">
      <p>내용을 불러오지 못했어요.</p>
      <button type="button" onClick={() => retry()} className={`${buttonStyle.secondary} mt-4`}>다시 시도</button>
    </div>
  );
}
