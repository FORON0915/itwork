import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { acceptAction, rejectAction } from "@/features/applications/actions";
import { ConfirmButton } from "@/features/applications/components/confirm-button";
import { buttonStyle, Card, EmptyState, StatusBadge } from "@/features/applications/components/ui";
import { getProject, getProjectApplications, requireMe } from "@/features/applications/queries";
import { formatWon } from "@/features/applications/rules";
import { APPLICATION_STATUS_LABEL, PROJECT_STATUS_LABEL } from "@/lib/constants";

export const metadata: Metadata = { title: "지원자 목록" };

export default async function ProjectApplicationsPage({ params }: PageProps<"/projects/[id]/applications">) {
  const { id } = await params;
  const me = await requireMe();
  const project = await getProject(id);
  if (!project || project.client_id !== me.id) notFound();
  const { applications, contractId } = await getProjectApplications(id);

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">지원자 목록</h1>
        <p className="mt-1">
          <Link href={`/projects/${id}`} className="underline underline-offset-4">{project.title}</Link>
        </p>
        <p className="mt-1 text-neutral-600">
          {PROJECT_STATUS_LABEL[project.status]}, 예산 {formatWon(project.budget)}, 지원 {applications.length}명
        </p>
      </div>
      {contractId && <Link href={`/contracts/${contractId}`} className={buttonStyle.primary}>계약 보기</Link>}
      {applications.length === 0 && <EmptyState title="아직 지원자가 없어요." />}
      <ul className="space-y-4">
        {applications.map((a) => (
          <li key={a.id}>
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">{a.name}</h2>
                  <p className="text-neutral-600">
                    {a.rating ? `별점 ${a.rating.avg_rating} (평가 ${a.rating.review_count}개)` : "아직 받은 평가가 없어요"}
                  </p>
                </div>
                <StatusBadge status={a.status} label={APPLICATION_STATUS_LABEL[a.status]} />
              </div>
              <p className="mt-3">제안 금액 <strong>{formatWon(a.proposed_pay)}</strong></p>
              <p className="mt-3 break-words whitespace-pre-wrap">{a.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/freelancers/${a.freelancer_id}`} className={buttonStyle.secondary}>프로필 보기</Link>
                {a.status === "pending" && project.status === "open" && (
                  <>
                    <ConfirmButton
                      action={rejectAction.bind(null, a.id)} label="거절" title={`${a.name}님의 지원을 거절할까요?`}
                      description="거절하면 되돌릴 수 없어요."
                    />
                    <ConfirmButton
                      variant="primary" action={acceptAction.bind(null, a.id)} label="수락" title={`${a.name}님을 수락할까요?`}
                      description={`${formatWon(a.proposed_pay)}에 계약이 만들어지고 모집이 마감돼요. 검토중인 다른 지원자는 자동으로 거절돼요.`}
                    />
                  </>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
