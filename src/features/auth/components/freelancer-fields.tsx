"use client";

import { useState } from "react";
import { WonInput } from "@/features/projects/components/masked-inputs";
import { SIDO } from "@/features/projects/format";
import { CATEGORY_LABEL } from "@/lib/constants";
import type { OnboardingState } from "../actions";
import { BIO_MAX, countChars } from "../rules";
import { FieldError, inputStyle } from "./text-field";

export type FreelancerValues = { categories: string[]; regions: string[]; desired_pay: string; bio: string };
const EMPTY: FreelancerValues = { categories: [], regions: [], desired_pay: "", bio: "" };

/** 분야, 활동 지역, 희망 금액, 소개 입력칸 */
export function FreelancerFields({ initial = EMPTY, errors }: { initial?: FreelancerValues; errors: OnboardingState["errors"] }) {
  const [regions, setRegions] = useState(initial.regions);
  const [bioLength, setBioLength] = useState(countChars(initial.bio));

  return (
    <>
      <fieldset aria-describedby="categories-error">
        <legend className="text-sm font-bold">분야 (1개 이상)</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {Object.entries(CATEGORY_LABEL).map(([value, label]) => (
            <label key={value} className="inline-flex min-h-10 cursor-pointer items-center rounded-full border border-neutral-300 px-4 text-sm has-checked:border-neutral-900 has-checked:bg-neutral-900 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <input type="checkbox" name="categories" value={value} defaultChecked={initial.categories.includes(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
        <FieldError id="categories-error">{errors.categories}</FieldError>
      </fieldset>

      <fieldset aria-describedby="regions-hint regions-error">
        <legend className="text-sm font-bold">활동 지역</legend>
        <details className="group mt-2 rounded-lg border border-neutral-300">
          <summary className="flex min-h-[50px] cursor-pointer list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
            <span className={regions.length ? "" : "text-neutral-500"}>{SIDO.filter((sido) => regions.includes(sido)).join(", ") || "지역을 선택해 주세요"}</span>
            <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0 fill-none stroke-current stroke-[1.5] group-open:rotate-180"><path d="m4 6 4 4 4-4" /></svg>
          </summary>
          <div className="grid grid-cols-3 gap-x-2 border-t border-neutral-200 p-3 sm:grid-cols-5">
            {SIDO.map((sido) => (
              <label key={sido} className="flex min-h-10 cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox" name="regions" value={sido} checked={regions.includes(sido)} className="size-4 accent-neutral-900"
                  onChange={(e) => setRegions(e.target.checked ? [...regions, sido] : regions.filter((r) => r !== sido))}
                />
                {sido}
              </label>
            ))}
          </div>
        </details>
        <p id="regions-hint" className="mt-1 text-xs text-neutral-600">여러 지역을 고를 수 있어요.</p>
        <FieldError id="regions-error">{errors.regions}</FieldError>
      </fieldset>

      <div>
        <label htmlFor="desired_pay" className="text-sm font-bold">희망 금액 (선택)</label>
        <WonInput id="desired_pay" name="desired_pay" autoComplete="off" placeholder="예: 300,000" defaultValue={initial.desired_pay} aria-invalid={Boolean(errors.desired_pay)} aria-describedby="desired_pay-hint desired_pay-error" />
        <p id="desired_pay-hint" className="mt-1 text-xs text-neutral-600">행사 1회 기준으로 적어 주세요.</p>
        <FieldError id="desired_pay-error">{errors.desired_pay}</FieldError>
      </div>

      <div>
        <label htmlFor="bio" className="text-sm font-bold">소개 (선택)</label>
        <textarea
          id="bio" name="bio" rows={5} defaultValue={initial.bio} placeholder="경력, 가능한 곡이나 진행 스타일을 적어 주세요."
          onChange={(e) => setBioLength(countChars(e.target.value))}
          aria-invalid={Boolean(errors.bio)} aria-describedby="bio-count bio-error" className={inputStyle}
        />
        <p id="bio-count" className={`mt-1 text-xs ${bioLength > BIO_MAX ? "text-red-700" : "text-neutral-600"}`}>{bioLength.toLocaleString("ko-KR")} / {BIO_MAX.toLocaleString("ko-KR")}자</p>
        <FieldError id="bio-error">{errors.bio}</FieldError>
      </div>
    </>
  );
}
