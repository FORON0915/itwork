"use client";

import { useState } from "react";
import { MESSAGE_MAX } from "../rules";

export const fieldStyle = "mt-2 w-full rounded-lg border border-neutral-300 px-3 py-2.5 placeholder:text-neutral-500 aria-invalid:border-red-600";

/** 지원 메시지 입력칸과 글자 수. 지원하기와 메시지 수정에서 함께 씀 */
export function MessageField({ id, defaultValue, error }: { id: string; defaultValue: string; error?: string }) {
  const [length, setLength] = useState([...defaultValue].length);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-bold">지원 메시지</label>
      <textarea
        id={id} name="message" rows={5} defaultValue={defaultValue} placeholder="비슷한 행사 경험과 가능한 곡을 적어 주세요."
        onChange={(event) => setLength([...event.target.value].length)}
        aria-invalid={!!error} aria-describedby={`${id}-count ${id}-error`} className={fieldStyle}
      />
      <p id={`${id}-count`} className={`mt-1 text-xs ${length > MESSAGE_MAX ? "text-red-700" : "text-neutral-600"}`}>
        {length.toLocaleString("ko-KR")} / {MESSAGE_MAX.toLocaleString("ko-KR")}자
      </p>
      <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-red-700">{error}</p>
    </div>
  );
}
