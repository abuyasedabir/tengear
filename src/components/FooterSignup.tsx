"use client";

import { useState } from "react";
import { IconArrow, IconCheck } from "./icons";
import { useT } from "./LangProvider";

/** Email or mobile sign-up for new drops and offers. Saved to the admin's Subscribers list. */
export function FooterSignup() {
  const t = useT();
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contact }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setState("done");
      setContact("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="flex items-center gap-3 rounded-2xl border border-signal/40 bg-signal/15 px-5 py-4 text-[15px] font-semibold">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-signal text-ink"><IconCheck className="h-5 w-5" /></span>
        {t("You're on the list! We'll tell you when new drops land.")}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="w-full">
      <div className="flex flex-col gap-2.5 rounded-2xl bg-white p-1.5 shadow-[0_10px_30px_rgb(0_0_0/0.18)] sm:flex-row sm:items-center sm:gap-0">
        <label htmlFor="footer-signup" className="sr-only">{t("Email or mobile number")}</label>
        <input
          id="footer-signup"
          type="text"
          inputMode="email"
          autoComplete="email"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder={t("Email or mobile number")}
          aria-invalid={!!error}
          aria-describedby={error ? "footer-signup-error" : undefined}
          className="h-12 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-[16px] text-ink outline-none placeholder:text-muted/80 focus-visible:outline-none"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="group flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-leaf px-6 text-[15px] font-bold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {state === "sending" ? t("Subscribing…") : t("Subscribe")}
          <IconArrow className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
      <p id="footer-signup-error" aria-live="polite" className={`mt-2 min-h-5 text-[13.5px] ${error ? "text-[#ffb4a8]" : "text-white/55"}`}>
        {error ? t(error) : t("No spam. Just new designs and the odd special offer.")}
      </p>
    </form>
  );
}
