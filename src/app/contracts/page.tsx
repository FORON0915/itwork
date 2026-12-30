import type { Metadata } from "next";
import Link from "next/link";
import { Card, EmptyState, StatusBadge, StatusTabs } from "@/features/applications/components/ui";
import { getMyContracts, requireMe } from "@/features/applications/queries";
import { formatDateTime, formatWon } from "@/features/applications/rules";
import type { ContractStatus } from "@/features/applications/types";
import { CONTRACT_STATUS_LABEL } from "@/lib/constants";

export const metadata: Metadata = { title: "내 계약" };

export default async function ContractsPage({ searchParams }: PageProps<"/contracts">) {
  const { status } = await searchParams;
  const me = await requireMe();
  const contracts = await getMyContracts(me);
  const current = typeof status === "string" && status in CONTRACT_STATUS_LABEL ? (status as ContractStatus) : undefined;
  const shown = current ? contracts.filter((c) => c.status === current) : contracts;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">내 계약</h1>
      {contracts.length === 0 ? (
        <EmptyState
          title={me.role === "client" ? "아직 계약이 없어요. 지원자를 수락하면 여기에 나타나요." : "아직 계약이 없어요. 지원이 수락되면 여기에 나타나요."}
          href="/projects" action="프로젝트 보기"
        />
      ) : (
        <>
          <StatusTabs path="/contracts" labels={CONTRACT_STATUS_LABEL} items={contracts} current={current} />
          {shown.length === 0 && <EmptyState title="이 상태의 계약이 없어요." href="/contracts" action="전체 보기" />}
          <ul className="space-y-4">
            {shown.map((c) => (
              <li key={c.id}>
                <Card>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold">
                      <Link href={`/contracts/${c.id}`} className="underline-offset-4 hover:underline">{c.project?.title}</Link>
                    </h2>
                    <StatusBadge status={c.status} label={CONTRACT_STATUS_LABEL[c.status]} />
                  </div>
                  {c.project && <p className="mt-1 text-neutral-600">{formatDateTime(c.project.event_start_at)}</p>}
                  <p className="mt-3">
                    {c.client_id === me.id ? "프리랜서" : "의뢰인"} {c.counterpart}, 계약 금액 <strong>{formatWon(c.amount)}</strong>
                  </p>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
