import { redirect } from "next/navigation";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { OnboardingForm } from "@/features/auth/components/onboarding-form";
import { hasFreelancerProfile } from "@/features/auth/queries";
import { getViewer } from "@/lib/auth";

export default async function Page() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.role === "client" || (viewer.role && (await hasFreelancerProfile(viewer.id)))) redirect("/projects");

  return (
    <section className="mx-auto max-w-[40rem]">
      <OnboardingForm roleSaved={Boolean(viewer.role)} />
      <div className="mt-4 text-center"><LogoutButton /></div>
    </section>
  );
}
