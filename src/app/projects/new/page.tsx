import { redirect } from "next/navigation";
import { ProjectForm } from "@/features/projects/components/project-form";
import { getViewer } from "@/features/projects/queries";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.role) redirect("/onboarding");
  if (viewer.role !== "client") redirect("/projects");

  return (
    <section>
      <h1 className="text-2xl font-bold">프로젝트 등록</h1>
      <p className="mt-2 text-sm text-neutral-600">프로젝트 하나에 프리랜서 한 명을 뽑습니다. 축가와 사회가 모두 필요하면 두 개로 나눠 등록해 주세요.</p>
      <ProjectForm />
    </section>
  );
}
