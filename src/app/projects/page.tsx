import Link from "next/link";
import { buttonStyle, EmptyState } from "@/components/ui";
import { ProjectBadges } from "@/features/projects/components/badges";
import { MyProjects } from "@/features/projects/components/my-projects";
import { Filters } from "@/features/projects/components/filters";
import { getProjects } from "@/features/projects/queries";
import { getViewer } from "@/lib/auth";
import { CATEGORY_LABEL } from "@/lib/constants";
import { formatPeriod, formatWon } from "@/lib/format";

const pill = "inline-flex min-h-10 items-center rounded-full border border-neutral-300 px-4 text-sm aria-[current=page]:border-neutral-900 aria-[current=page]:bg-neutral-900 aria-[current=page]:text-white";

export default async function Page({ searchParams }: PageProps<"/projects">) {
  const params = await searchParams;
  const read = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value.trim() : "";
  };
  const filter = {
    category: read("category"), region: read("region"), from: read("from"),
    to: read("to"), status: read("status"), minBudget: read("minBudget"),
  };
  const page = /^[1-9]\d{0,2}$/.test(read("page")) ? Number(read("page")) : 1;
  const viewer = await getViewer();
  const isClient = viewer?.role === "client";
  const mine = isClient && read("tab") === "mine";

  const header = (
    <>
      <h1 className="text-2xl font-bold">프로젝트 찾기</h1>

      {isClient && (
        <nav aria-label="보기" className="mt-6 flex flex-wrap gap-2">
          {([["전체 프로젝트", "/projects", !mine], ["내가 등록한 프로젝트", "/projects?tab=mine", mine]] as const).map(([label, href, active]) => (
            <Link key={href} href={href} aria-current={active ? "page" : undefined} className={pill}>{label}</Link>
          ))}
        </nav>
      )}
    </>
  );

  if (mine) {
    return (
      <section>
        {header}
        <div className="mt-6">
          <MyProjects clientId={viewer.id} />
        </div>
      </section>
    );
  }

  const { projects, total } = await getProjects(filter, page);
  const categories = [["", "전체"], ...Object.entries(CATEGORY_LABEL)];

  return (
    <section>
      {header}

      <nav aria-label="분야" className="mt-6 flex flex-wrap gap-2">
        {categories.map(([value, label]) => (
          <Link
            key={value || "all"}
            href={{ pathname: "/projects", query: { ...filter, category: value } }}
            scroll={false}
            aria-current={filter.category === value ? "page" : undefined}
            className={pill}
          >
            {label}
          </Link>
        ))}
      </nav>

      {/* key: 주소의 조건이 바뀌면 입력칸도 다시 그림 */}
      <Filters key={JSON.stringify(filter)} filter={filter} />

      {total === 0 ? (
        <div className="mt-8">
          <EmptyState title="조건에 맞는 프로젝트가 없어요" href="/projects" action="필터 초기화" />
        </div>
      ) : (
        <>
          <div className="mt-6 flex justify-between text-sm text-neutral-600">
            <p>프로젝트 {total}개</p>
            <p>행사일 빠른순</p>
          </div>
          <ul className="mt-5 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/projects/${project.id}`} className="flex h-full flex-col rounded-lg border border-neutral-200 p-5 hover:border-neutral-900">
                  <ProjectBadges project={project} />
                  <strong className="mt-3 break-words text-lg leading-snug">{project.title}</strong>
                  <span className="mt-2 text-sm text-neutral-600">{formatPeriod(project.event_start_at, project.event_end_at)}</span>
                  <span className="text-sm text-neutral-600">{project.region_sido} {project.region_sigungu}</span>
                  <span className="mt-auto pt-4 text-sm text-neutral-600">예산 <strong className="text-lg text-neutral-900">{formatWon(project.budget)}</strong></span>
                </Link>
              </li>
            ))}
          </ul>
          {projects.length < total && (
            <div className="mt-8 flex justify-center">
              <Link href={{ pathname: "/projects", query: { ...filter, page: page + 1 } }} scroll={false} className={buttonStyle.secondary}>
                더 보기
              </Link>
            </div>
          )}
        </>
      )}
    </section>
  );
}
