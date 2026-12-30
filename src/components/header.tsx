import Link from "next/link";
import { getViewer } from "@/features/projects/queries";
import { SERVICE_NAME } from "@/lib/constants";

/** 와이어프레임의 상단 메뉴 (비로그인 · 의뢰인 · 프리랜서) */
export async function Header() {
  const role = (await getViewer())?.role;
  const right = role
    ? [
        ...(role === "freelancer" ? [["내 지원", "/applications"]] : []),
        ["내 계약", "/contracts"],
        ["알림", "/notifications"],
        ["내 프로필", "/profile"],
      ]
    : [["로그인", "/login"]];

  return (
    <header className="border-b border-neutral-200">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-5 text-sm">
        <Link href="/" className="font-bold">{SERVICE_NAME}</Link>
        <Link href="/projects">프로젝트 찾기</Link>
        {role === "client" && <Link href="/projects/new">프로젝트 등록</Link>}
        <span className="ml-auto flex flex-wrap gap-x-6 gap-y-2">
          {right.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </span>
      </nav>
    </header>
  );
}
