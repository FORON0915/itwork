"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { buttonStyle } from "@/components/ui";
import { CATEGORY_LABEL } from "@/lib/constants";
import { saveProject, type FieldErrors, type ProjectValues } from "../actions";
import { SIDO, sigunguOf } from "../format";
import { CancelButton } from "./cancel-button";

const EMPTY: ProjectValues = {
  title: "", category: "", event_start_at: "", event_end_at: "",
  region_sido: "", region_sigungu: "", venue_name: "", budget: "", description: "",
};
const input = "mt-1 block w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 py-2.5 font-normal aria-invalid:border-red-700 disabled:bg-neutral-100 disabled:text-neutral-500";
const hint = "mt-1 block text-xs font-normal text-neutral-600";

type Props = { id?: string | null; initial?: ProjectValues; locked?: boolean };

/** 등록과 수정이 같이 쓰는 폼. 수정이면 id와 원래 값을 넘김. locked면 일시·예산을 잠금 */
export function ProjectForm({ id = null, initial = EMPTY, locked = false }: Props) {
  const [state, action, pending] = useActionState(saveProject.bind(null, id), { error: "", errors: {}, values: initial, tries: 0 });

  return (
    <div className="mt-6 max-w-2xl">
      {/* key: 저장에 실패하면 적었던 값으로 입력칸을 다시 그림 */}
      <form key={state.tries} id="project-form" action={action} noValidate className="space-y-5 text-sm font-medium">
        <Fields values={state.values} errors={state.errors} locked={locked} />
      </form>
      <p role="alert" className="mt-4 text-red-700">{state.error}</p>
      {id ? (
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <CancelButton id={id} />
          <div className="ml-auto flex flex-wrap gap-2">
            <Link href={`/projects/${id}`} className={buttonStyle.secondary}>취소하고 돌아가기</Link>
            <button form="project-form" disabled={pending} className={buttonStyle.primary}>{pending ? "저장하는 중" : "저장"}</button>
          </div>
        </div>
      ) : (
        <button form="project-form" disabled={pending} className={`${buttonStyle.primary} mt-2 w-full`}>{pending ? "등록하는 중" : "프로젝트 등록"}</button>
      )}
    </div>
  );
}

function Fields({ values, errors, locked }: { values: ProjectValues; errors: FieldErrors; locked: boolean }) {
  const [title, setTitle] = useState(values.title);
  const [description, setDescription] = useState(values.description);
  const [sido, setSido] = useState(values.region_sido);

  const invalid = (name: keyof ProjectValues) => ({ name, "aria-invalid": Boolean(errors[name]) });
  const error = (name: keyof ProjectValues) => errors[name] && <span className="mt-1 block font-normal text-red-700">{errors[name]}</span>;

  return (
    <>
      <label className="block">
        제목
        <input {...invalid("title")} maxLength={100} placeholder="예: 토요일 예식 축가 1인 구합니다" value={title} onChange={(e) => setTitle(e.target.value)} className={input} />
        <span className={hint}>{title.length} / 100자</span>
        {error("title")}
      </label>
      <label className="block">
        분야
        <select {...invalid("category")} defaultValue={values.category} className={input}>
          <option value="">분야를 선택해 주세요</option>
          {Object.entries(CATEGORY_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {error("category")}
      </label>
      {locked && <p className="rounded-lg bg-neutral-100 px-4 py-3 font-normal">지원자가 있어서 행사 일시와 예산은 바꿀 수 없어요.</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          행사 시작
          <input {...invalid("event_start_at")} type="datetime-local" disabled={locked} defaultValue={values.event_start_at} className={input} />
          {error("event_start_at")}
        </label>
        <label className="block">
          행사 종료
          <input {...invalid("event_end_at")} type="datetime-local" disabled={locked} defaultValue={values.event_end_at} className={input} />
          {error("event_end_at")}
        </label>
        <label className="block">
          시·도
          <select {...invalid("region_sido")} value={sido} onChange={(e) => setSido(e.target.value)} className={input}>
            <option value="">선택</option>
            {SIDO.map((name) => <option key={name}>{name}</option>)}
          </select>
          {error("region_sido")}
        </label>
        <label className="block">
          시·군·구
          <select key={sido} {...invalid("region_sigungu")} defaultValue={values.region_sigungu} className={input}>
            <option value="">선택</option>
            {sigunguOf(sido).map((name) => <option key={name}>{name}</option>)}
          </select>
          {error("region_sigungu")}
        </label>
      </div>
      <label className="block">
        행사장 이름 (선택)
        <input {...invalid("venue_name")} placeholder="예: 라온웨딩홀 3층" defaultValue={values.venue_name} className={input} />
      </label>
      <label className="block">
        예산
        <input {...invalid("budget")} type="number" inputMode="numeric" disabled={locked} placeholder="원 단위로 입력해 주세요" defaultValue={values.budget} className={input} />
        <span className={hint}>지원자는 이 금액을 참고해 금액을 제안합니다.</span>
        {error("budget")}
      </label>
      <label className="block">
        상세 내용
        <textarea {...invalid("description")} maxLength={5000} rows={6} placeholder="필요한 역할, 준비된 장비, 리허설 시간을 적어 주세요." value={description} onChange={(e) => setDescription(e.target.value)} className={input} />
        <span className={hint}>{description.length.toLocaleString("ko-KR")} / 5,000자</span>
        {error("description")}
      </label>
    </>
  );
}
