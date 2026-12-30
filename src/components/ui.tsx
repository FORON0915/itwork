import Link from "next/link";

// 여러 화면이 함께 쓰는 작은 부품. 모양은 와이어프레임을 따릅니다.

export const buttonStyle = {
  primary: "inline-flex min-h-11 items-center justify-center rounded-lg bg-neutral-900 px-5 font-medium text-white hover:bg-neutral-700 disabled:opacity-60",
  secondary: "inline-flex min-h-11 items-center justify-center rounded-lg border border-neutral-300 bg-white px-5 font-medium hover:bg-neutral-100 disabled:opacity-60",
};

const tones = {
  strong: "border-neutral-900 bg-neutral-900 text-white",
  line: "border-neutral-300 bg-white text-neutral-900",
  muted: "border-neutral-200 bg-neutral-200 text-neutral-700",
};
const STATUS_TONE: Record<string, keyof typeof tones> = {
  pending: "line", accepted: "strong", rejected: "muted", withdrawn: "muted",
  pending_payment: "strong", in_progress: "line", completed: "muted", cancelled: "muted",
};

/** status는 DB 값 그대로, label은 constants.ts의 표시 이름 */
export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span className={`inline-block shrink-0 rounded border px-2 py-0.5 text-xs font-medium ${tones[STATUS_TONE[status] ?? "muted"]}`}>{label}</span>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-neutral-200 p-5">{children}</div>;
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p role="status" className="rounded-lg bg-neutral-100 px-4 py-3">{children}</p>;
}

export function EmptyState({ title, href, action }: { title: string; href?: string; action?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-neutral-300 px-5 py-12 text-center">
      <p className="text-neutral-700">{title}</p>
      {href && action && <Link href={href} className={`${buttonStyle.secondary} mt-4`}>{action}</Link>}
    </div>
  );
}

/** 상태별로 걸러 보는 링크 */
export function StatusTabs<S extends string>({ path, labels, current }: { path: string; labels: Record<S, string>; current?: S }) {
  const tabs = [{ key: undefined, label: "전체" }, ...(Object.keys(labels) as S[]).map((key) => ({ key, label: labels[key] }))];
  return (
    <nav aria-label="상태별로 보기" className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <Link
          key={tab.key ?? "all"}
          href={tab.key ? `${path}?status=${tab.key}` : path}
          aria-current={tab.key === current ? "page" : undefined}
          className="inline-flex min-h-10 items-center rounded-full border border-neutral-300 px-4 text-sm aria-[current=page]:border-neutral-900 aria-[current=page]:bg-neutral-900 aria-[current=page]:text-white"
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

/** 목록의 한 줄. 왼쪽은 상태와 제목, 오른쪽은 금액과 버튼 */
export function ListRow({ badge, title, href, detail, amount, children }: {
  badge: React.ReactNode;
  title?: string;
  href: string;
  detail: string;
  amount: string;
  children?: React.ReactNode;
}) {
  return (
    <Card>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          {badge}
          <h2 className="mt-1 font-bold break-words">
            <Link href={href} className="underline-offset-4 hover:underline">{title}</Link>
          </h2>
          <p className="mt-1 text-sm text-neutral-600">{detail}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <strong>{amount}</strong>
          {children}
        </div>
      </div>
    </Card>
  );
}

/** 제목이 있는 카드 안에 이름과 값을 줄줄이 보여 줌 */
export function InfoCard({ title, rows }: { title: string; rows: [string, React.ReactNode][] }) {
  return (
    <Card>
      <h2 className="mb-4 font-bold">{title}</h2>
      <dl className="space-y-3 text-sm">
        {rows.map(([name, value]) => (
          <div key={name} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
            <dt className="text-neutral-600">{name}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function ListSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">불러오는 중</span>
      <div className="h-8 w-40 animate-pulse rounded bg-neutral-200" />
      {[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-lg bg-neutral-100" />)}
    </div>
  );
}
