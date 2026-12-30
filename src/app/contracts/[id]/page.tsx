import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonStyle, Card, InfoCard, Notice } from "@/components/ui";
import { cancelAction, completeAction } from "@/features/applications/actions";
import { ConfirmButton } from "@/features/applications/components/confirm-button";
import { ContractSteps } from "@/features/applications/components/contract-steps";
import { getContract } from "@/features/applications/queries";
import { projectPeriod, projectRegion } from "@/features/applications/rules";
import type { Review } from "@/features/applications/types";
import { requireMe } from "@/lib/auth";
import { formatDate, formatDateTime, formatWon } from "@/lib/format";

export const metadata: Metadata = { title: "계약 상세" };

type ContractDetail = NonNullable<Awaited<ReturnType<typeof getContract>>>;

export default async function ContractPage({ params }: PageProps<"/contracts/[id]">) {
  const { id } = await params;
  const me = await requireMe();
  const contract = await getContract(id, me);
  if (!contract) notFound();
  const { status, project, payment } = contract;

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">계약 상세</h1>
        {project && (
          <p className="mt-2 text-neutral-600">
            <Link href={`/projects/${project.id}`} className="underline-offset-4 hover:underline">{project.title}</Link>
          </p>
        )}
      </div>
      {status === "cancelled" ? <Notice>결제 전에 취소된 계약입니다</Notice> : <ContractSteps status={status} />}

      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_19rem] md:gap-8">
        <div className="space-y-4">
          <InfoCard
            title="계약 내용"
            rows={[
              ["의뢰인", contract.clientName],
              ["프리랜서", <Link key="freelancer" href={`/freelancers/${contract.freelancer_id}`} className="underline-offset-4 hover:underline">{contract.freelancerName}</Link>],
              ["행사 일시", project ? projectPeriod(project) : "-"],
              ["행사장", project ? [projectRegion(project), project.venue_name].filter(Boolean).join(" · ") : "-"],
              ["계약 금액", formatWon(contract.amount)],
              ["계약일", formatDate(contract.created_at)],
            ]}
          />
          {status === "in_progress" && payment && (
            <InfoCard
              title="결제 정보"
              rows={[
                ["상태", "결제 완료"],
                ["결제 금액", formatWon(payment.amount)],
                ["결제 수단", payment.method ?? "-"],
                ["승인 일시", payment.approved_at ? formatDateTime(payment.approved_at) : "-"],
              ]}
            />
          )}
          {status === "completed" && (
            <InfoCard
              title="평가"
              rows={[
                ["내가 쓴 평가", reviewText(contract.myReview, "아직 작성하지 않았어요")],
                ["받은 평가", reviewText(contract.receivedReview, "아직 받지 않았어요")],
              ]}
            />
          )}
        </div>
        <NextStep contract={contract} />
      </div>
    </section>
  );
}

function reviewText(review: Review | undefined, empty: string) {
  return review ? [`★ ${review.rating}`, review.comment].filter(Boolean).join(" · ") : empty;
}

/** 오른쪽 카드. 지금 단계에서 내가 할 일만 보여 줌 */
function NextStep({ contract }: { contract: ContractDetail }) {
  const { id, status, isClient, amount, counterpart, myReview } = contract;

  if (status === "pending_payment") {
    return (
      <Card>
        {isClient ? (
          <>
            <p className="text-sm text-neutral-600">결제할 금액</p>
            <p className="mt-2 mb-3 text-2xl font-bold">{formatWon(amount)}</p>
            <Link href={`/contracts/${id}/pay`} className={`${buttonStyle.primary} mb-3 w-full`}>결제하기</Link>
          </>
        ) : (
          <p className="mb-4 font-bold">의뢰인의 결제를 기다리고 있어요</p>
        )}
        <ConfirmButton
          className="w-full" action={cancelAction.bind(null, id)} label="계약 취소" title="계약을 취소할까요?"
          description="프로젝트는 다시 모집중으로 바뀌고 상대방에게 알림이 갑니다."
        />
        <p className="mt-3 text-xs text-neutral-600">결제한 뒤에는 취소와 환불이 되지 않아요.</p>
      </Card>
    );
  }
  if (status === "in_progress") {
    return (
      <Card>
        {isClient ? (
          <>
            <h2 className="font-bold">행사가 끝났나요?</h2>
            <p className="mt-3 mb-4 text-sm text-neutral-600">완료로 처리하면 서로 평가를 남길 수 있어요.</p>
            <ConfirmButton
              variant="primary" className="w-full" action={completeAction.bind(null, id)} label="완료 처리" title="행사를 완료 처리할까요?"
              description="완료하면 되돌릴 수 없어요. 양쪽 모두 평가를 남길 수 있게 됩니다."
            />
          </>
        ) : (
          <p className="font-bold">의뢰인이 완료 처리하면 평가할 수 있어요</p>
        )}
      </Card>
    );
  }
  if (status === "completed" && !myReview) {
    return (
      <Card>
        <h2 className="mb-4 font-bold">{counterpart} 님과의 작업은 어땠나요?</h2>
        <Link href={`/contracts/${id}/review`} className={`${buttonStyle.primary} w-full`}>평가하기</Link>
      </Card>
    );
  }
  return null;
}
