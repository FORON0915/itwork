"use client";

import Link from "next/link";
import { useActionState } from "react";
import { buttonStyle, Notice } from "@/components/ui";
import { signup } from "../actions";
import { PASSWORD_MIN } from "../rules";
import { TextField } from "./text-field";

export function SignupForm() {
  const [state, action, pending] = useActionState(signup, { email: "", errors: {} });
  if (state.notice) return <div className="mt-6"><Notice>{state.notice}</Notice></div>;

  return (
    <form action={action} noValidate className="mt-6 space-y-5">
      <TextField label="이메일" name="email" type="email" autoComplete="email" placeholder="name@example.com" defaultValue={state.email} error={state.errors.email} />
      <TextField label="비밀번호" name="password" type="password" autoComplete="new-password" placeholder="비밀번호를 입력해 주세요" hint={`${PASSWORD_MIN}자 이상`} error={state.errors.password} />
      <TextField label="비밀번호 확인" name="confirm" type="password" autoComplete="new-password" placeholder="한 번 더 입력해 주세요" error={state.errors.confirm} />
      <p role="alert" className="text-sm text-red-700 empty:hidden">{state.error}</p>
      <button disabled={pending} className={`${buttonStyle.primary} w-full`}>{pending ? "가입하는 중" : "가입하고 계속하기"}</button>
      <p className="text-center text-sm text-neutral-600">
        이미 계정이 있나요? <Link href="/login" className="ml-1 font-bold text-neutral-900 underline-offset-4 hover:underline">로그인</Link>
      </p>
    </form>
  );
}
