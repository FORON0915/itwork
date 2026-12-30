import Link from "next/link";
import { notFound } from "next/navigation";
import { RemoveButton } from "@/features/projects/components/remove-button";
import { formatDateTime, formatWon } from "@/features/projects/format";
import { countApplications, getProject, getViewer } from "@/features/projects/queries";
import { CATEGORY_LABEL, PROJECT_STATUS_LABEL } from "@/lib/constants";

export default async function Page({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const [project, viewer] = await Promise.all([getProject(id), getViewer()]);
  if (!project) notFound();

  const isOwner = viewer?.id === project.client_id;
  const isOpen = project.status === "open";
  const canApply = isOpen && viewer?.role !== "client" && new Date(project.event_start_at) > new Date();
  const applications = isOwner ? await countApplications(id) : 0;

  const details = [
    ["카테고리", CATEGORY_LABEL[project.category]],
    ["행사 시작", formatDateTime(project.event_start_at)],
    ["행사 끝", formatDateTime(project.event_end_at)],
    ["지역", `${project.region_sido} ${project.region_sigungu}`],
    ["행사장", project.venue_name ?? "미정"],
    ["올린 사람", project.client.display_name],
  ];

  return (
    <article>
      <span className="rounded bg-neutral-200 px-2.5 py-1 text-sm font-medium">{PROJECT_STATUS_LABEL[project.status]}</span>
      <h1 className="mt-3 break-words text-2xl font-bold">{project.title}</h1>

      <div className="mt-6 grid items-start gap-8 md:grid-cols-[1fr_18rem]">
        <div className="min-w-0">
          <dl className="grid grid-cols-[6rem_1fr] gap-y-3 border-y border-neutral-200 py-5">
            {details.map(([name, value]) => (
              <div key={name} className="contents">
                <dt className="text-neutral-600">{name}</dt>
                <dd className="min-w-0 break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-6 text-lg font-bold">설명</h2>
          <p className="mt-2 whitespace-pre-line break-words">{project.description}</p>
        </div>

        <aside className="space-y-3 rounded-xl bg-neutral-100 p-5">
          <p className="text-sm text-neutral-600">예산</p>
          <p className="text-2xl font-bold">{formatWon(project.budget)}</p>
          {canApply && (
            <Link href={`/projects/${id}/apply`} className="block rounded-lg bg-neutral-900 px-4 py-3 text-center text-white">지원하기</Link>
          )}
          {isOwner && (
            <Link href={`/projects/${id}/applications`} className="block rounded-lg bg-neutral-900 px-4 py-3 text-center text-white">
              지원자 {applications}명 보기
            </Link>
          )}
          {isOwner && isOpen && (
            <>
              <Link href={`/projects/${id}/edit`} className="block rounded-lg border border-neutral-400 px-4 py-2.5 text-center">수정</Link>
              <RemoveButton id={id} hasApplications={applications > 0} />
            </>
          )}
        </aside>
      </div>
      <Link href="/projects" className="mt-8 inline-block underline underline-offset-4">목록으로</Link>
    </article>
  );
}
