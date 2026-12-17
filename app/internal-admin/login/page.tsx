import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default function AdminLogin() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink px-5">
      <LoginForm />
    </div>
  );
}
