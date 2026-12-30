import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyle, EmptyState, ListRow, Notice, StatusBadge, StatusTabs } from "@/components/ui";
import { withdrawAction } from "@/features/applications/actions";
import { ConfirmButton } from "@/features/applications/components/confirm-button";
import { MessageEditButton } from "@/features/applications/components/message-edit-button";
import { getMyApplications } from "@/features/applications/queries";
import { projectPeriod, projectRegion } from "@/features/applications/rules";
import type { ApplicationStatus } from "@/features/applications/types";
import { requireMe } from "@/lib/auth";
import { APPLICATION_STATUS_LABEL } from "@/lib/constants";
import { formatWon } from "@/lib/format";

export const metadata: Metadata = { title: "내 지원" };

export default async function MyApplicationsPage({ searchParams }: PageProps<"/applications">) {
  const { status, applied } = await searchParams;
  const me = await requireMe();
  if (me.role !== "freelancer") {
    return <EmptyState title="내 지원은 프리랜서 계정에서 볼 수 있어요." href="/contracts" action="내 계약 보기" />;
  }
  const applications = await getMyApplications(me);
  const current = typeof status === "string" && status in APPLICATION_STATUS_LABEL ? (status as ApplicationStatus) : undefined;
  const shown = current ? applications.filter((a) => a.status === current) : applications;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">내 지원</h1>
      {applied && <Notice>지원서를 보냈어요. 의뢰인이 확인하면 상태가 바뀌어요.</Notice>}
      {applications.length === 0 ? (
        <EmptyState title="아직 지원한 프로젝트가 없어요" href="/projects" action="프로젝트 찾기" />
      ) : (
        <>
          <StatusTabs path="/applications" labels={APPLICATION_STATUS_LABEL} current={current} />
          {shown.length === 0 && <EmptyState title="이 상태의 지원이 없어요." href="/applications" action="전체 보기" />}
          <ul className="space-y-6">
            {shown.map((a) => (
              <li key={a.id}>
                <ListRow
                  badge={<StatusBadge status={a.status} label={APPLICATION_STATUS_LABEL[a.status]} />}
                  title={a.project?.title} href={`/projects/${a.project_id}`}
                  detail={a.project ? `${projectPeriod(a.project)} · ${a.project.venue_name || projectRegion(a.project)}` : ""}
                  amount={formatWon(a.proposed_pay)}
                >
                  {a.status === "pending" && (
                    <>
                      <MessageEditButton applicationId={a.id} message={a.message} />
                      <ConfirmButton
                        action={withdrawAction.bind(null, a.id)} label="철회" confirmLabel="지원 철회" title="지원을 철회할까요?"
                        description="철회하면 이 프로젝트에 다시 지원할 수 없어요."
                      />
                    </>
                  )}
                  {a.contractId && <Link href={`/contracts/${a.contractId}`} className={buttonStyle.secondary}>계약 보기</Link>}
                </ListRow>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
