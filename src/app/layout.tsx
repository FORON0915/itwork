import type { Metadata } from "next";
import Link from "next/link";
import { SERVICE_NAME } from "@/lib/constants";
import "./globals.css";

export const metadata: Metadata = {
  title: SERVICE_NAME,
  description: "행사장과 음악·진행 프리랜서를 연결하는 매칭 플랫폼",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="flex min-h-dvh flex-col antialiased">
        <header className="border-b border-neutral-200">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
            <Link href="/" className="font-bold">{SERVICE_NAME}</Link>
            <Link href="/projects">프로젝트 찾기</Link>
            <Link href="/login" className="ml-auto">로그인</Link>
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
