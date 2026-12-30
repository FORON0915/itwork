import type { ComponentProps } from "react";

export const inputStyle = "mt-2 block w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-4 py-3 text-base font-normal placeholder:text-neutral-500 aria-invalid:border-red-700";

export function FieldError({ id, children }: { id: string; children?: string }) {
  return <p id={id} role="alert" className="mt-1 text-sm text-red-700 empty:hidden">{children}</p>;
}

/** 이름표, 입력칸, 도움말, 오류 문구를 한 묶음으로 */
export function TextField({ label, name, hint, error, ...props }: ComponentProps<"input"> & { label: string; name: string; hint?: string; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-bold">{label}</label>
      <input {...props} id={name} name={name} aria-invalid={Boolean(error)} aria-describedby={`${name}-hint ${name}-error`} className={inputStyle} />
      {hint && <p id={`${name}-hint`} className="mt-1 text-xs text-neutral-600">{hint}</p>}
      <FieldError id={`${name}-error`}>{error}</FieldError>
    </div>
  );
}
