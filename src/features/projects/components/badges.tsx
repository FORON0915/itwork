import { CATEGORY_LABEL, PROJECT_STATUS_LABEL } from "@/lib/constants";
import type { Project } from "../queries";

const badge = "rounded border px-2 py-0.5 text-xs font-medium";
const statusTone = {
  open: "border-neutral-900 bg-neutral-900 text-white",
  closed: "border-neutral-200 bg-neutral-200 text-neutral-700",
  cancelled: "border-neutral-300 bg-white text-neutral-900",
};

export function StatusBadge({ status }: { status: Project["status"] }) {
  return <span className={`inline-block ${badge} ${statusTone[status]}`}>{PROJECT_STATUS_LABEL[status]}</span>;
}

/** 모집 상태와 분야 표시. 목록과 상세에서 함께 씀 */
export function ProjectBadges({ project }: { project: Pick<Project, "status" | "category"> }) {
  return (
    <span className="flex gap-2">
      <StatusBadge status={project.status} />
      <span className={`${badge} border-neutral-300`}>{CATEGORY_LABEL[project.category]}</span>
    </span>
  );
}
