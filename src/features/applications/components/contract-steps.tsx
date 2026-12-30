import type { ContractStatus } from "../types";

const STEPS: { status: ContractStatus; label: string }[] = [
  { status: "pending_payment", label: "결제 대기" },
  { status: "in_progress", label: "진행중" },
  { status: "completed", label: "완료" },
];

/** 계약이 지금 어느 단계인지. 취소된 계약에는 쓰지 않음 */
export function ContractSteps({ status }: { status: ContractStatus }) {
  const now = STEPS.findIndex((step) => step.status === status);
  return (
    <ol className="grid grid-cols-3 gap-2">
      {STEPS.map((step, i) => (
        <li
          key={step.status}
          aria-current={i === now ? "step" : undefined}
          className={`border-t-4 pt-2 ${i <= now ? "border-neutral-900" : "border-neutral-200 text-neutral-600"} ${i === now ? "font-bold" : ""}`}
        >
          {step.label}
        </li>
      ))}
    </ol>
  );
}
