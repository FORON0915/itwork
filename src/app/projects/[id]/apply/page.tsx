import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/features/applications/components/apply-form";
import { buttonStyle, Card, EmptyState, ProjectInfo } from "@/features/applications/components/ui";
import { getApplyState, getProject, requireMe } from "@/features/applications/queries";
import { isPast } from "@/features/applications/rules";
import type { Me, Project } from "@/features/applications/types";
import { APPLICATION_STATUS_LABEL } from "@/lib/constants";

export const metadata: Metadata = { title: "지원하기" };

export default async function ApplyPage({ params }: PageProps<"/projects/[id]/apply">) {
  const { id } = await params;
  const me = await requireMe();
  const project = await getProject(id);
  if (!project) notFound();
  return (
    <section className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">지원하기</h1>
      <Card>
        <h2 className="mb-3 text-lg font-bold">{project.title}</h2>
        <ProjectInfo project={project} />
      </Card>
      <ApplyBody project={project} me={me} />
      <Link href={`/projects/${id}`} className={buttonStyle.secondary}>프로젝트로 돌아가기</Link>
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
        href="/applications" action="내 지원 내역 보기"
      />
    );
  }
  if (project.status !== "open" || isPast(project.event_start_at)) return <EmptyState title="모집이 끝난 프로젝트예요." href="/projects" action="다른 프로젝트 보기" />;
  if (!hasProfile) return <EmptyState title="지원하려면 프리랜서 프로필이 필요해요." href="/profile" action="프로필 작성하기" />;
  return <ApplyForm projectId={project.id} />;
}
