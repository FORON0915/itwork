import Link from "next/link";

export default function HomePage() {
  return (
    <section className="py-12">
      <h1 className="text-3xl font-bold">행사에 필요한 음악과 진행, 여기서 찾으세요</h1>
      <p className="mt-3 text-neutral-600">축가, 연주, 사회, DJ, 음향 프리랜서와 행사장을 연결합니다.</p>
      <Link href="/projects" className="mt-6 inline-block rounded-lg bg-neutral-900 px-5 py-3 text-white">
        프로젝트 보기
      </Link>
    </section>
  );
}
