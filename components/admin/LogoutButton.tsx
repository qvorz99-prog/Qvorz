import { logoutAction } from "@/app/internal-admin/auth-actions";

export default function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button className="text-left text-sm text-paper/60 hover:text-paper">Log out</button>
    </form>
  );
}
