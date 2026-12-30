import { notFound, redirect } from "next/navigation";
import { ProjectForm } from "@/features/projects/components/project-form";
import { toKstInput } from "@/features/projects/format";
import { countApplications, getProject, getViewer } from "@/features/projects/queries";

export default async function Page({ params }: PageProps<"/projects/[id]/edit">) {
  const { id } = await params;
  const [project, viewer] = await Promise.all([getProject(id), getViewer()]);
  if (!project) notFound();
  if (!viewer) redirect("/login");
  if (viewer.id !== project.client_id || project.status !== "open") redirect(`/projects/${id}`);

  const locked = (await countApplications(id)) > 0;

  return (
    <section>
      <h1 className="text-2xl font-bold">프로젝트 수정</h1>
      <p className="mt-2 text-sm text-neutral-600">모집 중일 때만 수정할 수 있어요.</p>
      <ProjectForm
        id={id}
        locked={locked}
        initial={{
          title: project.title,
          category: project.category,
          event_start_at: toKstInput(new Date(project.event_start_at)),
          event_end_at: toKstInput(new Date(project.event_end_at)),
          region_sido: project.region_sido,
          region_sigungu: project.region_sigungu,
          venue_name: project.venue_name ?? "",
          budget: String(project.budget),
          description: project.description,
        }}
      />
    </section>
  );
}
