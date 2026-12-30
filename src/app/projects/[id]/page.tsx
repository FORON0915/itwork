import Link from "next/link";
import { notFound } from "next/navigation";
import { buttonStyle, Card } from "@/components/ui";
import { ProjectBadges } from "@/features/projects/components/badges";
import { countApplications, getContractId, getMyApplicationStatus, getProject, type Project } from "@/features/projects/queries";
import { getViewer } from "@/lib/auth";
import { APPLICATION_STATUS_LABEL } from "@/lib/constants";
import { formatDate, formatPeriod, formatWon } from "@/lib/format";

const wide = "w-full";

export default async function Page({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const [project, viewer] = await Promise.all([getProject(id), getViewer()]);
  if (!project) notFound();

  const rows = [
    ["행사 일시", formatPeriod(project.event_start_at, project.event_end_at)],
    ["지역", `${project.region_sido} ${project.region_sigungu}`],
    ["행사장", project.venue_name ?? "미정"],
    ["예산", formatWon(project.budget)],
  ];

  return (
    <article className="grid items-start gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0">
        <ProjectBadges project={project} />
        <h1 className="mt-3 break-words text-2xl font-bold">{project.title}</h1>
        <p className="mt-2 text-sm text-neutral-600">{project.client.display_name} · {formatDate(project.created_at)} 등록</p>
        <div className="mt-6">
          <Card>
            <dl className="space-y-3 text-sm">
              {rows.map(([name, value]) => (
                <div key={name} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4">
                  <dt className="text-neutral-600">{name}</dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
        <h2 className="mt-8 font-bold">상세 내용</h2>
        <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-600">{project.description}</p>
      </div>

      <aside>
        <Card>
          <div className="space-y-3">
            {viewer?.id === project.client_id
              ? <OwnerPanel project={project} />
              : <ApplyPanel project={project} viewer={viewer} />}
          </div>
        </Card>
      </aside>
    </article>
  );
}

/** 글을 올린 본인: 지원자 관리 */
async function OwnerPanel({ project }: { project: Project }) {
  const { id, status } = project;
  const [count, contractId] = await Promise.all([
    countApplications(id),
    status === "closed" ? getContractId(id) : null,
  ]);

  return (
    <>
      <p className="text-sm text-neutral-600">지원자</p>
      <p className="text-2xl font-bold">{count}명</p>
      {status !== "cancelled" && (
        <Link href={`/projects/${id}/applications`} className={`${buttonStyle.primary} ${wide}`}>지원자 보기</Link>
      )}
      {status === "open" && <Link href={`/projects/${id}/edit`} className={`${buttonStyle.secondary} ${wide}`}>수정하기</Link>}
      {contractId && <Link href={`/contracts/${contractId}`} className={`${buttonStyle.secondary} ${wide}`}>계약 보기</Link>}
    </>
  );
}

/** 그 밖의 사람: 지원하기. 다른 의뢰인에게는 버튼 없음 */
async function ApplyPanel({ project, viewer }: { project: Project; viewer: Awaited<ReturnType<typeof getViewer>> }) {
  const { id, status } = project;
  const mine = viewer?.role === "freelancer" ? await getMyApplicationStatus(id, viewer.id) : null;
  const blocked =
    status === "cancelled" ? "모집이 취소된 프로젝트예요."
    : status === "closed" ? "모집이 마감됐어요."
    : new Date(project.event_start_at) <= new Date() ? "행사가 이미 시작돼 지원할 수 없어요."
    : "";

  return (
    <>
      <p className="text-sm text-neutral-600">의뢰인 예산</p>
      <p className="text-2xl font-bold">{formatWon(project.budget)}</p>
      {viewer?.role === "client" ? null : mine ? (
        <>
          <p className="text-sm">내 지원 상태: <strong>{APPLICATION_STATUS_LABEL[mine]}</strong></p>
          <Link href="/applications" className={`${buttonStyle.secondary} ${wide}`}>내 지원 보기</Link>
        </>
      ) : blocked ? (
        <>
          <button disabled className={`${buttonStyle.primary} ${wide}`}>지원하기</button>
          <p className="text-sm text-neutral-600">{blocked}</p>
        </>
      ) : (
        <>
          <Link href={viewer ? `/projects/${id}/apply` : "/login"} className={`${buttonStyle.primary} ${wide}`}>지원하기</Link>
          <p className="text-xs text-neutral-600">금액은 지원할 때 직접 제안할 수 있어요.</p>
        </>
      )}
    </>
  );
}
