import type { Metadata } from "next";
import Link from "next/link";
import { withdrawAction } from "@/features/applications/actions";
import { ConfirmButton } from "@/features/applications/components/confirm-button";
import { buttonStyle, Card, EmptyState, Notice, StatusBadge, StatusTabs } from "@/features/applications/components/ui";
import { getMyApplications, requireMe } from "@/features/applications/queries";
import { formatDateTime, formatWon } from "@/features/applications/rules";
import type { ApplicationStatus } from "@/features/applications/types";
import { APPLICATION_STATUS_LABEL } from "@/lib/constants";

export const metadata: Metadata = { title: "내 지원 내역" };

export default async function MyApplicationsPage({ searchParams }: PageProps<"/applications">) {
  const { status, applied } = await searchParams;
  const me = await requireMe();
  if (me.role !== "freelancer") {
    return <EmptyState title="지원 내역은 프리랜서 계정에서 볼 수 있어요." href="/contracts" action="내 계약 보기" />;
  }
  const applications = await getMyApplications(me);
  const current = typeof status === "string" && status in APPLICATION_STATUS_LABEL ? (status as ApplicationStatus) : undefined;
  const shown = current ? applications.filter((a) => a.status === current) : applications;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">내 지원 내역</h1>
      {applied && <Notice tone="done">지원했어요. 의뢰인이 확인하면 상태가 바뀌어요.</Notice>}
      {applications.length === 0 ? (
        <EmptyState title="아직 지원한 프로젝트가 없어요." href="/projects" action="프로젝트 찾아보기" />
      ) : (
        <>
          <StatusTabs path="/applications" labels={APPLICATION_STATUS_LABEL} items={applications} current={current} />
          {shown.length === 0 && <EmptyState title="이 상태의 지원 내역이 없어요." href="/applications" action="전체 보기" />}
          <ul className="space-y-4">
            {shown.map((a) => (
              <li key={a.id}>
                <Card>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-bold">
                      <Link href={`/projects/${a.project_id}`} className="underline-offset-4 hover:underline">{a.project?.title}</Link>
                    </h2>
                    <StatusBadge status={a.status} label={APPLICATION_STATUS_LABEL[a.status]} />
                  </div>
                  {a.project && <p className="mt-1 text-neutral-600">{formatDateTime(a.project.event_start_at)}</p>}
                  <p className="mt-3">제안 금액 <strong>{formatWon(a.proposed_pay)}</strong></p>
                  <details className="mt-3">
                    <summary className="cursor-pointer py-1">보낸 메시지 보기</summary>
                    <p className="mt-1 break-words whitespace-pre-wrap text-neutral-700">{a.message}</p>
                  </details>
                  {a.status === "pending" && (
                    <div className="mt-4">
                      <ConfirmButton
                        action={withdrawAction.bind(null, a.id)} label="지원 철회" title="지원을 철회할까요?"
                        description="철회하면 이 프로젝트에 다시 지원할 수 없어요."
                      />
                    </div>
                  )}
                  {a.contractId && <Link href={`/contracts/${a.contractId}`} className={`${buttonStyle.primary} mt-4`}>계약 보기</Link>}
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
