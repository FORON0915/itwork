import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyle, EmptyState, ListRow, StatusBadge, StatusTabs } from "@/components/ui";
import { getMyContracts } from "@/features/applications/queries";
import { projectPeriod } from "@/features/applications/rules";
import type { ContractStatus } from "@/features/applications/types";
import { requireMe } from "@/lib/auth";
import { CONTRACT_STATUS_LABEL } from "@/lib/constants";
import { formatWon } from "@/lib/format";

export const metadata: Metadata = { title: "내 계약" };

const TAB_LABEL = { ...CONTRACT_STATUS_LABEL, pending_payment: "결제 대기" };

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
        <EmptyState title="아직 계약이 없어요" href="/projects" action="프로젝트 찾기" />
      ) : (
        <>
          <StatusTabs path="/contracts" labels={TAB_LABEL} current={current} />
          {shown.length === 0 && <EmptyState title="이 상태의 계약이 없어요." href="/contracts" action="전체 보기" />}
          <ul className="space-y-6">
            {shown.map((c) => (
              <li key={c.id}>
                <ListRow
                  badge={<StatusBadge status={c.status} label={CONTRACT_STATUS_LABEL[c.status]} />}
                  title={c.project?.title} href={`/contracts/${c.id}`}
                  detail={[c.counterpart, c.project && projectPeriod(c.project)].filter(Boolean).join(" · ")}
                  amount={formatWon(c.amount)}
                >
                  <RowAction {...c} />
                </ListRow>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** 지금 할 일이 있으면 그 버튼, 없으면 계약 보기 */
function RowAction({ id, status, isClient, reviewed }: { id: string; status: ContractStatus; isClient: boolean; reviewed: boolean }) {
  if (status === "pending_payment") {
    return isClient ? (
      <Link href={`/contracts/${id}/pay`} className={buttonStyle.primary}>결제하기</Link>
    ) : (
      <span className="text-sm text-neutral-600">의뢰인 결제를 기다리는 중</span>
    );
  }
  if (status === "completed" && !reviewed) return <Link href={`/contracts/${id}/review`} className={buttonStyle.secondary}>평가하기</Link>;
  return <Link href={`/contracts/${id}`} className={buttonStyle.secondary}>계약 보기</Link>;
}
