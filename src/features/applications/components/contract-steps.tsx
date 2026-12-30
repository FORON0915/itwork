import { CONTRACT_STATUS_LABEL } from "@/lib/constants";
import type { ContractStatus } from "../types";

const STEPS: ContractStatus[] = ["pending_payment", "in_progress", "completed"];

/** 계약이 지금 어느 단계인지. 취소된 계약에는 쓰지 않음 */
export function ContractSteps({ status }: { status: ContractStatus }) {
  const now = STEPS.indexOf(status);
  return (
    <ol className="grid grid-cols-3 gap-2 text-sm">
      {STEPS.map((step, i) => (
        <li
          key={step}
          aria-current={i === now ? "step" : undefined}
          className={`border-t-4 pt-2 ${i <= now ? "border-neutral-900" : "border-neutral-200"} ${i === now ? "font-bold" : "text-neutral-600"}`}
        >
          {CONTRACT_STATUS_LABEL[step]}
        </li>
      ))}
    </ol>
  );
}
