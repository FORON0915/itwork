import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelAction, completeAction } from "@/features/applications/actions";
import { ConfirmButton } from "@/features/applications/components/confirm-button";
import { ContractSteps } from "@/features/applications/components/contract-steps";
import { buttonStyle, Card, Notice, ProjectInfo, StatusBadge } from "@/features/applications/components/ui";
import { getContract, requireMe } from "@/features/applications/queries";
import { formatWon } from "@/features/applications/rules";
import type { ContractStatus } from "@/features/applications/types";
import { CONTRACT_STATUS_LABEL } from "@/lib/constants";

export const metadata: Metadata = { title: "계약 상세" };

const GUIDE: Record<ContractStatus, { client: string; freelancer: string }> = {
  pending_payment: { client: "결제하면 계약이 시작돼요.", freelancer: "의뢰인이 결제하면 계약이 시작돼요." },
  in_progress: { client: "행사가 끝나면 완료 처리를 해 주세요.", freelancer: "행사가 끝나면 의뢰인이 완료 처리를 해요." },
  completed: { client: "계약이 완료됐어요.", freelancer: "계약이 완료됐어요." },
  cancelled: { client: "결제 전에 취소된 계약이에요. 프로젝트는 다시 모집 상태가 됐어요.", freelancer: "결제 전에 취소된 계약이에요." },
};

export default async function ContractPage({ params }: PageProps<"/contracts/[id]">) {
  const { id } = await params;
  const me = await requireMe();
  const contract = await getContract(id, me);
  if (!contract) notFound();
  const { status, isClient, project } = contract;

  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-start justify-between gap-3">
        <h1 className="text-2xl font-bold">계약 상세</h1>
        <StatusBadge status={status} label={CONTRACT_STATUS_LABEL[status]} />
      </div>
      {status !== "cancelled" && <ContractSteps status={status} />}
      <Notice>{GUIDE[status][isClient ? "client" : "freelancer"]}</Notice>

      <Card>
        <p className="text-neutral-600">계약 금액</p>
        <p className="text-2xl font-bold">{formatWon(contract.amount)}</p>
        <p className="mt-3">
          {isClient ? "프리랜서" : "의뢰인"}{" "}
          {isClient ? (
            <Link href={`/freelancers/${contract.counterpartId}`} className="font-medium underline underline-offset-4">{contract.counterpart}</Link>
          ) : (
            <strong>{contract.counterpart}</strong>
          )}
        </p>
      </Card>

      {project && (
        <Card>
          <h2 className="mb-3 text-lg font-bold">{project.title}</h2>
          <ProjectInfo project={project} />
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        <Link href="/contracts" className={buttonStyle.secondary}>내 계약 목록</Link>
        {status === "pending_payment" && (
          <ConfirmButton
            action={cancelAction.bind(null, id)} label="계약 취소" title="계약을 취소할까요?"
            description="취소하면 이 계약은 되돌릴 수 없고 프로젝트는 다시 모집 상태가 돼요."
          />
        )}
        {status === "pending_payment" && isClient && <Link href={`/contracts/${id}/pay`} className={buttonStyle.primary}>결제하기</Link>}
        {status === "in_progress" && isClient && (
          <ConfirmButton
            variant="primary" action={completeAction.bind(null, id)} label="완료 처리" title="계약을 완료할까요?"
            description="행사가 끝났는지 확인해 주세요. 완료하면 되돌릴 수 없어요."
          />
        )}
        {status === "completed" &&
          (contract.reviewed ? <p className="self-center text-neutral-600">평가를 남겼어요</p> : <Link href={`/contracts/${id}/review`} className={buttonStyle.primary}>평가하기</Link>)}
      </div>
    </section>
  );
}
