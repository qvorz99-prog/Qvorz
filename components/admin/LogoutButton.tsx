"use client";

export default function LogoutButton() {
  return (
    <button
      className="text-left text-sm text-paper/60 hover:text-paper"
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        window.location.href = "/admin/login";
      }}
    >
      Log out
    </button>
  );
}
