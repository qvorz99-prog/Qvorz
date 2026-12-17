"use client";

import { useFormState, useFormStatus } from "react-dom";
import { loginAction, type LoginState } from "@/app/internal-admin/auth-actions";

function Submit() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="btn mt-7 w-full py-3.5">{pending ? "Checking…" : "Log in"}</button>;
}

export default function LoginForm() {
  const [state, action] = useFormState<LoginState, FormData>(loginAction, { error: "" });
  return (
    <form action={action} className="w-full max-w-sm bg-paper p-8">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-full-dark.png" alt="QVORZ" className="mx-auto h-28 w-auto" />
      <p className="mt-4 text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-clay">Admin</p>
      <div className="mt-6 space-y-5">
        <div>
          <label className="label" htmlFor="user">Username</label>
          <input id="user" name="user" autoComplete="username" required maxLength={100} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="pass">Password</label>
          <input id="pass" name="pass" type="password" autoComplete="current-password" required maxLength={200} className="field" />
        </div>
      </div>
      {state.error && <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{state.error}</p>}
      <Submit />
    </form>
  );
}
