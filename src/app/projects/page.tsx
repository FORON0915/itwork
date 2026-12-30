import Form from "next/form";
import Link from "next/link";
import { formatDateTime, formatWon, SIDO } from "@/features/projects/format";
import { getProjects } from "@/features/projects/queries";
import { CATEGORY_LABEL } from "@/lib/constants";

const input = "mt-1 block w-full rounded-lg border border-neutral-400 bg-white px-3 py-2";

export default async function Page({ searchParams }: PageProps<"/projects">) {
  const params = await searchParams;
  const read = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value.trim() : "";
  };
  const filter = {
    q: read("q"), category: read("category"), sido: read("sido"),
    from: read("from"), to: read("to"), minBudget: read("minBudget"),
  };
  const projects = await getProjects(filter);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">프로젝트 찾기</h1>
        <Link href="/projects/new" className="rounded-lg bg-neutral-900 px-5 py-3 text-white">프로젝트 등록</Link>
      </div>

      {/* key: 조건 지우기를 누르면 입력칸도 비워지게 */}
      <Form key={JSON.stringify(filter)} action="/projects" className="mt-6 grid gap-4 rounded-xl bg-neutral-100 p-5 sm:grid-cols-3">
        <label className="text-sm font-medium">
          제목 검색
          <input name="q" type="search" defaultValue={filter.q} className={input} />
        </label>
        <label className="text-sm font-medium">
          카테고리
          <select name="category" defaultValue={filter.category} className={input}>
            <option value="">전체</option>
            {Object.entries(CATEGORY_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          지역
          <select name="sido" defaultValue={filter.sido} className={input}>
            <option value="">전체</option>
            {SIDO.map((sido) => <option key={sido}>{sido}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">
          행사 날짜 (부터)
          <input name="from" type="date" defaultValue={filter.from} className={input} />
        </label>
        <label className="text-sm font-medium">
          행사 날짜 (까지)
          <input name="to" type="date" defaultValue={filter.to} className={input} />
        </label>
        <label className="text-sm font-medium">
          예산
          <select name="minBudget" defaultValue={filter.minBudget} className={input}>
            <option value="">전체</option>
            <option value="300000">30만원 이상</option>
            <option value="500000">50만원 이상</option>
            <option value="1000000">100만원 이상</option>
          </select>
        </label>
        <div className="flex items-center gap-4 sm:col-span-3">
          <button className="rounded-lg bg-neutral-900 px-6 py-2.5 text-white">찾기</button>
          <Link href="/projects" className="underline underline-offset-4">조건 지우기</Link>
        </div>
      </Form>

      <p className="mt-8 text-neutral-600">모집중인 프로젝트 {projects.length}개</p>
      <ul className="mt-2 divide-y divide-neutral-200 border-y border-neutral-200">
        {projects.map((project) => (
          <li key={project.id}>
            <Link href={`/projects/${project.id}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-2 py-4 hover:bg-neutral-50">
              <span className="min-w-0">
                <strong className="block break-words text-lg">{project.title}</strong>
                <span className="text-neutral-600">
                  {CATEGORY_LABEL[project.category]} · {project.region_sido} {project.region_sigungu} · {formatDateTime(project.event_start_at)}
                </span>
              </span>
              <strong className="text-lg">{formatWon(project.budget)}</strong>
            </Link>
          </li>
        ))}
      </ul>
      {projects.length === 0 && <p className="py-12 text-center text-neutral-600">조건에 맞는 프로젝트가 없습니다.</p>}
    </section>
  );
}
