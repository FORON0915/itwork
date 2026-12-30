import Link from "next/link";
import { buttonStyle, Card, EmptyState, StatusBadge } from "@/components/ui";
import { PROJECT_STATUS_LABEL } from "@/lib/constants";
import { formatPeriod } from "@/lib/format";
import { getMyProjects } from "../queries";

/** 의뢰인이 올린 프로젝트 목록. 모집 상태에 따라 오른쪽 버튼이 달라짐 */
export async function MyProjects({ clientId }: { clientId: string }) {
  const projects = await getMyProjects(clientId);
  if (projects.length === 0) {
    return <EmptyState title="아직 등록한 프로젝트가 없어요" href="/projects/new" action="프로젝트 등록" />;
  }

  return (
    <ul className="space-y-4">
      {projects.map((project) => {
        const { id, status } = project;
        const contract = project.contracts.find((c) => c.status !== "cancelled");
        return (
          <li key={id}>
            <Card>
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="min-w-0">
                  <StatusBadge status={status} label={PROJECT_STATUS_LABEL[status]} />
                  <h2 className="mt-2 break-words font-bold">
                    <Link href={`/projects/${id}`} className="underline-offset-4 hover:underline">{project.title}</Link>
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    {formatPeriod(project.event_start_at, project.event_end_at)} · {project.region_sido} {project.region_sigungu}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 text-sm">
                  {status === "cancelled" && <span className="text-neutral-600">모집이 취소됨</span>}
                  {status === "open" && (
                    <>
                      <span className="text-neutral-600">지원자 {project.applications[0]?.count ?? 0}명</span>
                      <Link href={`/projects/${id}/applications`} className={buttonStyle.secondary}>지원자 보기</Link>
                    </>
                  )}
                  {status === "closed" && contract && (
                    <>
                      <span className="text-neutral-600">{contract.status === "completed" ? "계약 완료" : "계약 진행중"}</span>
                      <Link href={`/contracts/${contract.id}`} className={buttonStyle.secondary}>계약 보기</Link>
                    </>
                  )}
                </div>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
