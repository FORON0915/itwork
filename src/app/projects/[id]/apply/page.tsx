import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, EmptyState } from "@/components/ui";
import { ApplyForm } from "@/features/applications/components/apply-form";
import { getApplyState, getProject } from "@/features/applications/queries";
import { isPast, projectPeriod, projectRegion } from "@/features/applications/rules";
import type { Project } from "@/features/applications/types";
import { requireMe, type Me } from "@/lib/auth";
import { APPLICATION_STATUS_LABEL } from "@/lib/constants";
import { formatWon } from "@/lib/format";

export const metadata: Metadata = { title: "지원하기" };

export default async function ApplyPage({ params }: PageProps<"/projects/[id]/apply">) {
  const { id } = await params;
  const me = await requireMe();
  const project = await getProject(id);
  if (!project) notFound();
  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-bold">지원하기</h1>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,1fr)_19rem] md:gap-8">
        <aside className="md:order-last">
          <Card>
            <p className="text-xs text-neutral-600">지원하는 프로젝트</p>
            <h2 className="mt-3 font-bold break-words">
              <Link href={`/projects/${id}`} className="underline-offset-4 hover:underline">{project.title}</Link>
            </h2>
            <p className="mt-3 text-sm text-neutral-600">{projectPeriod(project)}</p>
            <p className="mt-2 text-sm text-neutral-600">{projectRegion(project)} · 예산 {formatWon(project.budget)}</p>
          </Card>
        </aside>
        <ApplyBody project={project} me={me} />
      </div>
    </section>
  );
}

async function ApplyBody({ project, me }: { project: Project; me: Me }) {
  if (me.role !== "freelancer") return <EmptyState title="프리랜서 계정만 지원할 수 있어요." />;
  const { hasProfile, application } = await getApplyState(project.id, me);
  if (application) {
    return (
      <EmptyState
        title={`이미 지원한 프로젝트예요. 현재 상태: ${APPLICATION_STATUS_LABEL[application.status]}`}
        href="/applications" action="내 지원 보기"
      />
    );
  }
  if (project.status !== "open" || isPast(project.event_start_at)) return <EmptyState title="모집이 끝난 프로젝트예요." href="/projects" action="다른 프로젝트 보기" />;
  if (!hasProfile) return <EmptyState title="지원하려면 프리랜서 프로필이 필요해요." href="/onboarding" action="프로필 만들기" />;
  return <ApplyForm projectId={project.id} />;
}
