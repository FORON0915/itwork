import Link from "next/link";
import { CATEGORY_LABEL } from "@/lib/constants";
import { formatDateTime, formatWon } from "../rules";
import type { Project } from "../types";

// 이 기능 안에서만 쓰는 작은 부품. 와이어프레임이 나오면 모양은 주로 여기서 맞춥니다.

export const buttonStyle = {
  primary: "inline-flex min-h-11 items-center justify-center rounded-lg bg-neutral-900 px-4 font-medium text-white hover:bg-neutral-700 disabled:opacity-60",
  secondary: "inline-flex min-h-11 items-center justify-center rounded-lg border border-neutral-300 px-4 font-medium hover:bg-neutral-100 disabled:opacity-60",
};

const tones = {
  wait: "bg-amber-100 text-amber-900",
  go: "bg-blue-100 text-blue-900",
  done: "bg-green-100 text-green-900",
  off: "bg-neutral-100 text-neutral-700",
};
const STATUS_TONE: Record<string, keyof typeof tones> = {
  pending: "wait", accepted: "done", rejected: "off", withdrawn: "off",
  pending_payment: "wait", in_progress: "go", completed: "done", cancelled: "off",
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium ${tones[STATUS_TONE[status] ?? "off"]}`}>{label}</span>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-neutral-200 p-5">{children}</div>;
}

export function Notice({ children, tone = "off" }: { children: React.ReactNode; tone?: keyof typeof tones }) {
  return <p role="status" className={`rounded-lg px-4 py-3 ${tones[tone]}`}>{children}</p>;
}

export function EmptyState({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-neutral-300 px-5 py-12 text-center">
      <p className="text-neutral-700">{title}</p>
      {href && action && <Link href={href} className={`${buttonStyle.secondary} mt-4`}>{action}</Link>}
    </div>
  );
}

/** 상태별 개수를 보여 주고 누르면 걸러 보는 링크. 개수가 0인 상태는 감춤 */
export function StatusTabs<S extends string>({ path, labels, items, current }: {
  path: string;
  labels: Record<S, string>;
  items: { status: S }[];
  current?: S;
}) {
  const tabs = [
    { key: undefined, label: "전체", count: items.length },
    ...(Object.keys(labels) as S[]).map((key) => ({ key, label: labels[key], count: items.filter((i) => i.status === key).length })),
  ].filter((tab) => !tab.key || tab.count > 0 || tab.key === current);
  return (
    <nav aria-label="상태별로 보기" className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.key ?? "all"}
          href={tab.key ? `${path}?status=${tab.key}` : path}
          aria-current={tab.key === current ? "page" : undefined}
          className="inline-flex min-h-11 items-center rounded-full border border-neutral-300 px-4 aria-[current=page]:border-neutral-900 aria-[current=page]:bg-neutral-900 aria-[current=page]:text-white"
        >
          {tab.label} {tab.count}
        </Link>
      ))}
    </nav>
  );
}

export function ProjectInfo({ project }: { project: Project }) {
  const rows = [
    ["분야", CATEGORY_LABEL[project.category]],
    ["일시", formatDateTime(project.event_start_at)],
    ["장소", [project.region_sido, project.region_sigungu, project.venue_name].filter(Boolean).join(" ")],
    ["예산", formatWon(project.budget)],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
      {rows.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="text-neutral-600">{name}</dt>
          <dd className="break-keep">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ListSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">불러오는 중</span>
      <div className="h-8 w-40 animate-pulse rounded bg-neutral-200" />
      {[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-neutral-100" />)}
    </div>
  );
}
