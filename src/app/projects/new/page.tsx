import { redirect } from "next/navigation";
import { ProjectForm } from "@/features/projects/components/project-form";
import { getViewer } from "@/features/projects/queries";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.role) redirect("/onboarding");

  return (
    <section>
      <h1 className="text-2xl font-bold">프로젝트 등록</h1>
      {viewer.role === "client"
        ? <ProjectForm />
        : <p className="mt-2 text-neutral-600">프로젝트는 의뢰인만 등록할 수 있습니다.</p>}
    </section>
  );
}
