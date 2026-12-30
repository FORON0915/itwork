import { logout } from "../actions";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button className="min-h-11 text-sm text-neutral-600 underline underline-offset-4 hover:text-neutral-900">로그아웃</button>
    </form>
  );
}
