import { TodoPage } from "@/components/todo-page";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { requireMe } from "@/lib/auth";

export default async function Page() {
  await requireMe();
  return (
    <>
      <TodoPage title="내 프로필" owner="B 회원" />
      <div className="mt-6"><LogoutButton /></div>
    </>
  );
}
