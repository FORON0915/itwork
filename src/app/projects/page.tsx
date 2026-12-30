import Form from "next/form";
import Link from "next/link";
import { formatDateTime, formatWon, SIDO } from "@/features/projects/format";
import { getProjects } from "@/features/projects/queries";
import { CATEGORY_LABEL, PROJECT_STATUS_LABEL } from "@/lib/constants";

const input = "mt-1 block w-full rounded-lg border border-neutral-400 bg-white px-3 py-2";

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
  const { projects, total } = await getProjects(filter, page);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">프로젝트 찾기</h1>
        <Link href="/projects/new" className="rounded-lg bg-neutral-900 px-5 py-3 text-white">프로젝트 등록</Link>
      </div>

      {/* key: 필터 초기화를 누르면 입력칸도 비워지게 */}
      <Form key={JSON.stringify(filter)} action="/projects" className="mt-6 grid gap-4 rounded-xl bg-neutral-100 p-5 sm:grid-cols-3">
        <label className="text-sm font-medium">
          분야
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
          상태
          <select name="status" defaultValue={filter.status || "open"} className={input}>
            {Object.entries(PROJECT_STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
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
          최소 예산 (원)
          <input name="minBudget" type="number" min={1} max={2147483647} placeholder="300000" defaultValue={filter.minBudget} className={input} />
        </label>
        <div className="flex items-center gap-4 sm:col-span-3">
          <button className="rounded-lg bg-neutral-900 px-6 py-2.5 text-white">찾기</button>
          <Link href="/projects" className="underline underline-offset-4">필터 초기화</Link>
        </div>
      </Form>

      {total === 0 ? (
        <div className="py-16 text-center">
          <p className="text-neutral-600">조건에 맞는 프로젝트가 없어요</p>
          <Link href="/projects" className="mt-4 inline-block rounded-lg border border-neutral-400 px-5 py-2.5">필터 초기화</Link>
        </div>
      ) : (
        <>
          <p className="mt-8 text-neutral-600">프로젝트 {total}개</p>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <li key={project.id}>
                <Link href={`/projects/${project.id}`} className="flex h-full flex-col rounded-xl border border-neutral-300 p-5 hover:border-neutral-900">
                  <span className="flex items-center gap-2 text-sm">
                    <span className="rounded bg-neutral-200 px-2 py-0.5 font-medium">{PROJECT_STATUS_LABEL[project.status]}</span>
                    <span className="text-neutral-600">{CATEGORY_LABEL[project.category]}</span>
                  </span>
                  <strong className="mt-3 break-words text-lg leading-snug">{project.title}</strong>
                  <span className="mt-2 text-neutral-600">{formatDateTime(project.event_start_at)}</span>
                  <span className="text-neutral-600">{project.region_sido} {project.region_sigungu}</span>
                  <strong className="mt-auto pt-4 text-lg">{formatWon(project.budget)}</strong>
                </Link>
              </li>
            ))}
          </ul>
          {projects.length < total && (
            <Link
              href={{ pathname: "/projects", query: { ...filter, page: page + 1 } }}
              scroll={false}
              className="mx-auto mt-8 block w-fit rounded-lg border border-neutral-400 px-8 py-3"
            >
              더 보기
            </Link>
          )}
        </>
      )}
    </section>
  );
}
