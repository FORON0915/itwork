"use client";

import { useState, type ComponentProps } from "react";

const field = "h-[50px] w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-4 text-base font-normal aria-invalid:border-red-700 disabled:bg-neutral-100 disabled:text-neutral-500";

/** 쉬고 있을 때는 "날짜와 시간" 또는 "2027.02.20 13:00"으로, 누르면 날짜 고르기 */
export function DateTimeInput({ defaultValue = "", ...props }: ComponentProps<"input">) {
  const [value, setValue] = useState(String(defaultValue));
  return (
    <span className="group relative mt-2 block">
      <input {...props} type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} onClick={(e) => e.currentTarget.showPicker()} className={`peer ${field} opacity-0 focus:opacity-100`} />
      <span aria-hidden className={`pointer-events-none absolute inset-0 flex items-center rounded-lg border border-neutral-300 px-4 text-base font-normal peer-focus:hidden peer-aria-invalid:border-red-700 peer-disabled:bg-neutral-100 ${value && !props.disabled ? "" : "text-neutral-500"}`}>
        {value ? value.replace("T", " ").replaceAll("-", ".") : "날짜와 시간"}
      </span>
    </span>
  );
}

/** 쉬고 있을 때는 "300,000원", 적는 동안에는 숫자만 (칸의 값은 안 바꾸고 위에 덮어 보여줌) */
export function WonInput({ defaultValue = "", ...props }: ComponentProps<"input">) {
  const [value, setValue] = useState(String(defaultValue));
  const masked = /^\d+$/.test(value);
  return (
    <span className="relative mt-2 block">
      <input {...props} inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value)} className={`peer ${field} ${masked ? "not-focus:text-transparent!" : ""}`} />
      {masked && (
        <span aria-hidden className={`pointer-events-none absolute inset-0 flex items-center px-4 text-base font-normal peer-focus:hidden ${props.disabled ? "text-neutral-500" : ""}`}>
          {Number(value).toLocaleString("ko-KR")}원
        </span>
      )}
    </span>
  );
}
