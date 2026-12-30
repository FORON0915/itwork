"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { buttonStyle } from "@/components/ui";
import { login } from "../actions";
import { TextField } from "./text-field";

export function LoginForm({ next, error }: { next: string; error?: string }) {
  const [state, action, pending] = useActionState(login, { email: "", errors: {}, error });
  const [firstNext] = useState(next); // 로그인에 실패해 화면을 다시 그려도 처음 주소를 유지

  return (
    <form action={action} noValidate className="mt-6 space-y-5">
      <input type="hidden" name="next" value={firstNext} />
      <TextField label="이메일" name="email" type="email" autoComplete="email" placeholder="name@example.com" defaultValue={state.email} error={state.errors.email} />
      <TextField label="비밀번호" name="password" type="password" autoComplete="current-password" placeholder="비밀번호를 입력해 주세요" error={state.errors.password} />
      <p role="alert" className="text-sm text-red-700 empty:hidden">{state.error}</p>
      <button disabled={pending} className={`${buttonStyle.primary} w-full`}>{pending ? "로그인하는 중" : "로그인"}</button>
      <p className="text-center text-sm text-neutral-600">
        아직 계정이 없나요? <Link href="/signup" className="ml-1 font-bold text-neutral-900 underline-offset-4 hover:underline">회원가입</Link>
      </p>
    </form>
  );
}
