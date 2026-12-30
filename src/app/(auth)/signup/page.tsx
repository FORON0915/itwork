import { SignupForm } from "@/features/auth/components/signup-form";
import { redirectIfLoggedIn } from "@/features/auth/queries";

export default async function Page() {
  await redirectIfLoggedIn();

  return (
    <section className="mx-auto max-w-[27.5rem]">
      <h1 className="text-2xl font-bold">회원가입</h1>
      <SignupForm />
    </section>
  );
}
