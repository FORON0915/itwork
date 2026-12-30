"use client";

import { useActionState } from "react";
import { CATEGORY_LABEL } from "@/lib/constants";
import { saveProject, type ProjectValues } from "../actions";
import { SIDO } from "../format";

const EMPTY: ProjectValues = {
  title: "", category: "", event_start_at: "", event_end_at: "",
  region_sido: "", region_sigungu: "", venue_name: "", budget: "", description: "",
};
const input = "mt-1 block w-full rounded-lg border border-neutral-400 bg-white px-3 py-2.5";

/** 등록과 수정이 같이 쓰는 폼. 수정이면 id와 원래 값을 넘김 */
export function ProjectForm({ id = null, initial = EMPTY }: { id?: string | null; initial?: ProjectValues }) {
  const [{ error, values }, action, pending] = useActionState(saveProject.bind(null, id), { error: "", values: initial });

  return (
    <form action={action} className="mt-6 max-w-2xl space-y-5">
      <label className="block font-medium">
        제목
        <input name="title" required maxLength={100} defaultValue={values.title} className={input} />
      </label>
      <label className="block font-medium">
        카테고리
        <select key={values.category} name="category" required defaultValue={values.category} className={input}>
          <option value="">고르기</option>
          {Object.entries(CATEGORY_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block font-medium">
          행사 시작
          <input name="event_start_at" type="datetime-local" required defaultValue={values.event_start_at} className={input} />
        </label>
        <label className="block font-medium">
          행사 끝
          <input name="event_end_at" type="datetime-local" required defaultValue={values.event_end_at} className={input} />
        </label>
        <label className="block font-medium">
          시·도
          <select key={values.region_sido} name="region_sido" required defaultValue={values.region_sido} className={input}>
            <option value="">고르기</option>
            {SIDO.map((sido) => <option key={sido}>{sido}</option>)}
          </select>
        </label>
        <label className="block font-medium">
          시·군·구
          <input name="region_sigungu" required placeholder="예: 강남구" defaultValue={values.region_sigungu} className={input} />
        </label>
      </div>
      <label className="block font-medium">
        행사장 이름 (안 적어도 됩니다)
        <input name="venue_name" defaultValue={values.venue_name} className={input} />
      </label>
      <label className="block font-medium">
        예산 (원)
        <input name="budget" type="number" required min={1} max={2147483647} placeholder="300000" defaultValue={values.budget} className={input} />
      </label>
      <label className="block font-medium">
        설명
        <textarea name="description" required maxLength={5000} rows={6} defaultValue={values.description} className={input} />
      </label>
      <p role="alert" className="text-red-700">{error}</p>
      <button disabled={pending} className="rounded-lg bg-neutral-900 px-6 py-3 text-white disabled:opacity-60">
        {pending ? "저장하는 중" : id ? "저장하기" : "등록하기"}
      </button>
    </form>
  );
}
