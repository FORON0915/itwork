import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { SERVICE_NAME } from "@/lib/constants";

/** 메뉴는 모든 화면에 있으므로, 조회에 실패해도 오류를 내지 않고 비로그인 메뉴로 보여 줌 */
async function getMenuRole() {
  try {
    return (await getViewer())?.role;
  } catch (error) {
    unstable_rethrow(error); // Next.js가 내부에서 쓰는 신호는 그대로 넘김
    console.error("상단 메뉴: 사용자 조회 실패", error);
  }
}

/** 와이어프레임의 상단 메뉴 (비로그인 · 의뢰인 · 프리랜서) */
export async function Header() {
  const role = await getMenuRole();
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
