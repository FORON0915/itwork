import { StatusBadge } from "@/components/ui";
import { CATEGORY_LABEL, PROJECT_STATUS_LABEL } from "@/lib/constants";
import type { Project } from "../queries";

/** 모집 상태(공용 배지)와 분야 이름. 목록과 상세에서 함께 씀 */
export function ProjectBadges({ project }: { project: Pick<Project, "status" | "category"> }) {
  return (
    <span className="flex gap-2">
      <StatusBadge status={project.status} label={PROJECT_STATUS_LABEL[project.status]} />
      <span className="rounded border border-neutral-300 px-2 py-0.5 text-xs font-medium">{CATEGORY_LABEL[project.category]}</span>
    </span>
  );
}
