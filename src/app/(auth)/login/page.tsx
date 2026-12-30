import { LoginForm } from "@/features/auth/components/login-form";
import { getPreviousPath, redirectIfLoggedIn } from "@/features/auth/queries";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await redirectIfLoggedIn();
  const { error } = await searchParams;

  return (
    <section className="mx-auto max-w-[27.5rem]">
      <h1 className="text-2xl font-bold">로그인</h1>
      <LoginForm next={await getPreviousPath()} error={error ? "링크가 만료됐거나 이미 사용됐어요. 로그인해 주세요." : undefined} />
    </section>
  );
}
