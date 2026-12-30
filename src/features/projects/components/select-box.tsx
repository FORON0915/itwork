import type { ComponentProps } from "react";

/** 와이어프레임 모양의 선택 칸 (오른쪽에 꺾쇠) */
export function SelectBox({ className = "", ...props }: ComponentProps<"select">) {
  return (
    <span className="relative mt-2 block">
      <select {...props} className={`h-[50px] w-full appearance-none rounded-lg border border-neutral-300 bg-white pr-10 pl-4 text-base font-normal aria-invalid:border-red-700 ${className}`} />
      <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 fill-none stroke-current stroke-[1.5]">
        <path d="m4 6 4 4 4-4" />
      </svg>
    </span>
  );
}
