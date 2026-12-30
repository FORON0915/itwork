import Form from "next/form";
import Link from "next/link";
import { buttonStyle, EmptyState } from "@/components/ui";
import { ProjectBadges } from "@/features/projects/components/badges";
import { MyProjects } from "@/features/projects/components/my-projects";
import { SIDO } from "@/features/projects/format";
import { getProjects, getViewer } from "@/features/projects/queries";
import { CATEGORY_LABEL, PROJECT_STATUS_LABEL } from "@/lib/constants";
import { formatPeriod, formatWon } from "@/lib/format";

const input = "mt-1 block h-11 w-full min-w-0 rounded-lg border border-neutral-300 bg-white px-3 font-normal";
const pill = "inline-flex min-h-10 items-center rounded-full border border-neutral-300 px-4 text-sm aria-[current=page]:border-neutral-900 aria-[current=page]:bg-neutral-900 aria-[current=page]:text-white";

export default async function Page({ searchParams }: PageProps<"/projects">) {
  const params = await searchParams;
  const read = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value.trim() : "";
  };
  const filter = {
    category: read("category"), sido: read("sido"), from: read("from"),
    to: read("to"), status: read("status"), minBudget: read("minBudget"),
  };
  const page = /^[1-9]\d{0,2}$/.test(read("page")) ? Number(read("page")) : 1;
  const viewer = await getViewer();
  const isClient = viewer?.role === "client";
  const mine = isClient && read("tab") === "mine";

  const header = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">프로젝트 찾기</h1>
        {/* 상단 메뉴(공용 layout)에 "프로젝트 등록"이 생기면 지울 버튼 */}
        {isClient && <Link href="/projects/new" className={buttonStyle.primary}>프로젝트 등록</Link>}
      </div>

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

      {/* key: 필터 초기화를 누르면 입력칸도 비워지게 */}
      <Form key={JSON.stringify(filter)} action="/projects" scroll={false} className="mt-4 grid gap-4 text-sm font-medium sm:grid-cols-2 lg:grid-cols-[1fr_2fr_1fr_1fr_auto] lg:items-end">
        <input type="hidden" name="category" value={filter.category} />
        <label>
          지역
          <select name="sido" defaultValue={filter.sido} className={input}>
            <option value="">전체 지역</option>
            {SIDO.map((sido) => <option key={sido}>{sido}</option>)}
          </select>
        </label>
        <fieldset className="min-w-0">
          <legend>행사 날짜</legend>
          <div className="flex items-center gap-2">
            <input name="from" type="date" aria-label="행사 날짜 부터" defaultValue={filter.from} className={input} />
            <span className="mt-1">~</span>
            <input name="to" type="date" aria-label="행사 날짜 까지" defaultValue={filter.to} className={input} />
          </div>
        </fieldset>
        <label>
          상태
          <select name="status" defaultValue={filter.status || "open"} className={input}>
            {Object.entries(PROJECT_STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>
          최소 예산 (원)
          <input name="minBudget" type="number" min={1} max={2147483647} placeholder="전체" defaultValue={filter.minBudget} className={input} />
        </label>
        <button className={buttonStyle.primary}>찾기</button>
      </Form>

      {total === 0 ? (
        <div className="mt-8">
          <EmptyState title="조건에 맞는 프로젝트가 없어요" href="/projects" action="필터 초기화" />
        </div>
      ) : (
        <>
          <div className="mt-8 flex justify-between text-sm text-neutral-600">
            <p>프로젝트 {total}개</p>
            <p>행사일 빠른순</p>
          </div>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <Link
              href={{ pathname: "/projects", query: { ...filter, page: page + 1 } }}
              scroll={false}
              className={`${buttonStyle.secondary} mx-auto mt-8 flex w-fit`}
            >
              더 보기
            </Link>
          )}
        </>
      )}
    </section>
  );
}
