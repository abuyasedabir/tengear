"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { Logo } from "@/components/Logo";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink p-4">
      <form action={action} className="w-full max-w-sm bg-bone p-7">
        <Logo />
        <h1 className="display mt-6 text-5xl">Admin sign in</h1>
        <label className="mt-6 block">
          <span className="field-label">Email</span>
          <input name="email" type="email" required autoComplete="username" className="field" />
        </label>
        <label className="mt-4 block">
          <span className="field-label">Password</span>
          <input name="password" type="password" required autoComplete="current-password" className="field" />
        </label>
        {state && !state.ok && <p role="alert" className="mt-3 text-sm font-semibold text-signal-2">{state.message}</p>}
        <button disabled={pending} className="btn btn-signal mt-5 w-full">{pending ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}
