"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { buttonStyle } from "@/components/ui";
import { ROLE_LABEL } from "@/lib/constants";
import { saveOnboarding, type OnboardingState } from "../actions";
import { checkName, checkRole } from "../rules";
import { FreelancerFields } from "./freelancer-fields";
import { FieldError, TextField } from "./text-field";

const ROLE_HELP = {
  client: "행사에 필요한 프리랜서를 찾고 있어요.",
  freelancer: "축가, 연주, 사회, DJ, 음향 일을 찾고 있어요.",
};

/** 1단계 역할·이름, 2단계 프리랜서 정보. roleSaved면 역할은 이미 저장된 것이므로 2단계만 보여 줌 */
export function OnboardingForm({ roleSaved }: { roleSaved: boolean }) {
  const [state, action, pending] = useActionState(saveOnboarding, { errors: {} });
  const [role, setRole] = useState("");
  const [wantsStep2, setWantsStep2] = useState(false);
  const [step1Errors, setStep1Errors] = useState<OnboardingState["errors"]>({});
  const [edited, setEdited] = useState<string[]>([]); // 안내를 본 뒤 고친 칸. 안내 문구를 바로 지움
  const step2 = roleSaved || wantsStep2;
  const errors: OnboardingState["errors"] = Object.fromEntries(
    Object.entries({ ...step1Errors, ...state.errors }).filter(([name]) => !edited.includes(name)),
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // 저장에 실패해도 적던 내용이 지워지지 않게 직접 보냄
    const formData = new FormData(event.currentTarget);
    setEdited([]);
    if (!step2) {
      const found = { role: checkRole(role), display_name: checkName(String(formData.get("display_name"))) };
      setStep1Errors(found);
      if (found.role || found.display_name) return;
      if (role === "freelancer") {
        setWantsStep2(true);
        window.scrollTo(0, 0);
        return;
      }
    }
    startTransition(() => action(formData));
  }

  return (
    <form onSubmit={submit} onChange={(e) => setEdited([...edited, (e.target as HTMLFormElement).name])} noValidate>
      {!roleSaved && (
        <div hidden={step2}>
          <h1 className="text-2xl font-bold">어떤 일로 오셨나요?</h1>
          <p className="mt-2 text-sm text-neutral-600">역할은 가입 후 바꿀 수 없어요. 두 역할이 모두 필요하면 계정을 따로 만들어야 합니다.</p>
          <div className="mt-6 space-y-6">
            <fieldset aria-describedby="role-error">
              <legend className="sr-only">역할</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                {(["client", "freelancer"] as const).map((value) => (
                  <label key={value} className="cursor-pointer rounded-lg border border-neutral-300 p-5 has-checked:border-neutral-900 has-checked:bg-neutral-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
                    <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} className="sr-only" />
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-bold">{ROLE_LABEL[value]}</span>
                      <span aria-hidden className={`rounded border px-2 py-0.5 text-xs font-medium ${role === value ? "border-neutral-900 bg-neutral-900 text-white" : "border-neutral-300 bg-white"}`}>{role === value ? "선택됨" : "선택"}</span>
                    </span>
                    <span className="mt-2 block text-sm text-neutral-600">{ROLE_HELP[value]}</span>
                  </label>
                ))}
              </div>
              <FieldError id="role-error">{errors.role}</FieldError>
            </fieldset>
            <TextField label="활동 이름" name="display_name" autoComplete="off" placeholder={role === "client" ? "예: 라온웨딩홀" : "예: 한가온"} hint="1~30자. 다른 회원에게 공개됩니다." error={errors.display_name} />
          </div>
        </div>
      )}

      <div hidden={!step2}>
        <h1 className="text-2xl font-bold">활동 정보를 알려주세요</h1>
        <p className="mt-2 text-sm text-neutral-600">의뢰인이 지원서를 볼 때 함께 확인하는 정보입니다.</p>
        <div className="mt-6 space-y-6">
          <FreelancerFields errors={errors} />
        </div>
      </div>

      <p role="alert" className="mt-4 text-sm text-red-700 empty:hidden">{state.error}</p>
      <div className="mt-6 flex gap-3">
        {step2 && !roleSaved && <button type="button" disabled={pending} onClick={() => setWantsStep2(false)} className={`${buttonStyle.secondary} shrink-0`}>이전</button>}
        <button disabled={pending} className={`${buttonStyle.primary} w-full`}>
          {pending ? "저장하는 중" : step2 ? "프로필 만들기" : role === "client" ? "시작하기" : "다음"}
        </button>
      </div>
    </form>
  );
}
