import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonStyle, Card, EmptyState, StatusBadge } from "@/components/ui";
import { acceptAction, rejectAction } from "@/features/applications/actions";
import { ConfirmButton } from "@/features/applications/components/confirm-button";
import { getProject, getProjectApplications } from "@/features/applications/queries";
import { requireMe } from "@/lib/auth";
import { APPLICATION_STATUS_LABEL, CATEGORY_LABEL } from "@/lib/constants";
import { formatWon } from "@/lib/format";

export const metadata: Metadata = { title: "지원자 목록" };

export default async function ProjectApplicationsPage({ params }: PageProps<"/projects/[id]/applications">) {
  const { id } = await params;
  const me = await requireMe();
  const project = await getProject(id);
  if (!project || project.client_id !== me.id) notFound();
  const { applications, contractId } = await getProjectApplications(id);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">지원자 {applications.length}명</h1>
          <p className="mt-2 text-neutral-600">
            <Link href={`/projects/${id}`} className="underline-offset-4 hover:underline">{project.title}</Link> · 예산 {formatWon(project.budget)}
          </p>
        </div>
        {contractId && <Link href={`/contracts/${contractId}`} className={buttonStyle.secondary}>계약 보기</Link>}
      </div>
      {applications.length === 0 && <EmptyState title="아직 지원자가 없어요. 지원이 오면 알림으로 알려드려요." />}
      <ul className="space-y-6">
        {applications.map((a) => (
          <li key={a.id}>
            <Card>
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-neutral-200 text-neutral-600">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-6">
                      <circle cx="12" cy="8.5" r="3.5" />
                      <path d="M5.5 19c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold">{a.name}</h2>
                      <StatusBadge status={a.status} label={APPLICATION_STATUS_LABEL[a.status]} />
                    </div>
                    <p className="mt-1 text-sm text-neutral-600">
                      {[
                        a.rating ? `★ ${a.rating.avg_rating} (${a.rating.review_count})` : "아직 평가 없음",
                        a.categories.map((c) => CATEGORY_LABEL[c]).join(", "),
                      ].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs text-neutral-600">제안 금액</p>
                  <strong className="text-lg">{formatWon(a.proposed_pay)}</strong>
                </div>
              </div>
              <p className="mt-4 text-sm break-words whitespace-pre-wrap text-neutral-700">{a.message}</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <Link href={`/freelancers/${a.freelancer_id}`} className="inline-flex min-h-11 items-center text-sm font-medium underline-offset-4 hover:underline">프로필 보기</Link>
                {a.status === "pending" && project.status === "open" && (
                  <div className="flex gap-2">
                    <ConfirmButton
                      action={rejectAction.bind(null, a.id)} label="거절" title="지원을 거절할까요?"
                      description="거절하면 되돌릴 수 없고, 지원자에게 알림이 갑니다."
                    />
                    <ConfirmButton
                      variant="primary" action={acceptAction.bind(null, a.id)} label="수락" title={`${a.name} 님을 수락할까요?`}
                      description={`${formatWon(a.proposed_pay)}으로 계약이 만들어지고, 다른 지원자는 모두 자동으로 거절됩니다.`}
                    />
                  </div>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
