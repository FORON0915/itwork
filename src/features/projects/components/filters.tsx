"use client";

import Form from "next/form";
import { useRef, useState } from "react";
import { buttonStyle } from "@/components/ui";
import { PROJECT_STATUS_LABEL } from "@/lib/constants";
import { SIDO, sigunguOf } from "../format";
import type { ProjectFilter } from "../queries";
import { SelectBox } from "./select-box";

const box = "mt-2 flex h-[50px] w-full items-center rounded-lg border border-neutral-300 bg-white px-4 text-base font-normal";
const day = (value: string) => value.replaceAll("-", ".");

/** 지역·행사 날짜·상태(와이어프레임) + 최소 예산(팀 결정). 고르면 바로 목록이 바뀜 */
export function Filters({ filter }: { filter: ProjectFilter }) {
  const form = useRef<HTMLFormElement>(null);
  const [from, setFrom] = useState(filter.from);
  const [to, setTo] = useState(filter.to);
  const [open, setOpen] = useState(false);
  const submit = () => form.current?.requestSubmit();
  const period = filter.from || filter.to ? `${day(filter.from)} ~ ${day(filter.to)}` : "전체 기간";

  return (
    <Form ref={form} action="/projects" scroll={false} className="mt-5 grid gap-4 text-sm font-semibold sm:grid-cols-2 lg:grid-cols-4">
      <input type="hidden" name="category" value={filter.category} />
      <label>
        지역
        <SelectBox name="region" defaultValue={filter.region} onChange={submit}>
          <option value="">전체 지역</option>
          {SIDO.map((sido) => (
            <optgroup key={sido} label={sido}>
              <option value={sido}>{sido} 전체</option>
              {sigunguOf(sido).map((name) => <option key={name} value={`${sido} ${name}`}>{sido} {name}</option>)}
            </optgroup>
          ))}
        </SelectBox>
      </label>
      <div className="relative">
        행사 날짜
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={box}>{period}</button>
        <div hidden={!open} className="absolute inset-x-0 top-full z-10 mt-1 space-y-3 rounded-lg border border-neutral-300 bg-white p-4 font-normal shadow-lg">
          <label className="block">
            부터
            <input name="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={box} />
          </label>
          <label className="block">
            까지
            <input name="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={box} />
          </label>
          <button className={`${buttonStyle.primary} w-full`}>적용</button>
        </div>
      </div>
      <label>
        상태
        <SelectBox name="status" defaultValue={filter.status || "open"} onChange={submit}>
          {Object.entries(PROJECT_STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </SelectBox>
      </label>
      <label>
        최소 예산
        <input
          name="minBudget" type="number" min={1} max={2147483647} placeholder="전체" defaultValue={filter.minBudget}
          onBlur={(e) => e.target.value !== filter.minBudget && submit()} className={box}
        />
      </label>
    </Form>
  );
}
