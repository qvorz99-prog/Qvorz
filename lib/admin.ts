import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verifyToken } from "./auth";

// Call at the top of every admin page and every admin server action.
export async function requireAdmin() {
  const token = cookies().get(COOKIE)?.value;
  if (!(await verifyToken(token))) redirect("/admin/login");
}
