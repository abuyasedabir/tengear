"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { FormResult } from "@/app/admin/actions";
import { prepareAndUpload } from "@/lib/render";

type Action = (state: FormResult, data: FormData) => Promise<FormResult>;

/** A form that shows "Saving…", then "Saved" or the error, next to its button, and keeps what was typed if saving fails. */
export function AdminForm({ action, submit = "Save changes", className, children, resetOnSuccess }: {
  action: Action;
  submit?: string;
  className?: string;
  children: React.ReactNode;
  resetOnSuccess?: boolean;
}) {
  const [state, run, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const [visible, setVisible] = useState(false);
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    if (!state) return;
    setVisible(true);
    if (state.ok && resetOnSuccess) {
      ref.current?.reset();
      setResetCount((n) => n + 1);
    }
    if (state.ok) {
      const timer = setTimeout(() => setVisible(false), 3500);
      return () => clearTimeout(timer);
    }
  }, [state, resetOnSuccess]);

  return (
    <form
      ref={ref}
      className={className}
      // Submitted by hand: a plain form action would clear everything typed, even when saving fails.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => run(data));
      }}
    >
      <div key={resetCount} className="contents">{children}</div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button disabled={pending} className="btn btn-ink !min-h-11 !py-2">{pending ? "Saving…" : submit}</button>
        {visible && state && (
          <p role={state.ok ? "status" : "alert"} className={`text-sm font-semibold ${state.ok ? "text-bottle" : "text-signal-2"}`}>{state.message}</p>
        )}
      </div>
    </form>
  );
}

/** A small delete button that asks first. */
export function DeleteButton({ action, id, label = "Delete", confirmText }: { action: (f: FormData) => Promise<void>; id: number; label?: string; confirmText: string }) {
  return (
    <form action={action} onSubmit={(e) => { if (!window.confirm(confirmText)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="text-sm font-semibold text-signal-2 underline-offset-2 hover:underline">{label}</button>
    </form>
  );
}

/** Uploads images straight away and passes their addresses to the form as a hidden field. */
export function ImagePicker({ name = "images", initial = [], max = 8, help, onSize }: {
  name?: string;
  initial?: string[];
  max?: number;
  help?: string;
  onSize?: (width: number, height: number) => void;
}) {
  const [images, setImages] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      for (const file of Array.from(files).slice(0, max - images.length)) {
        const { url, width, height } = await prepareAndUpload(file);
        onSize?.(width, height);
        setImages((list) => [...list, url]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  const move = (i: number, delta: number) =>
    setImages((list) => {
      const next = [...list];
      const j = i + delta;
      if (j < 0 || j >= next.length) return list;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      <div className="flex flex-wrap gap-2">
        {images.map((src, i) => (
          <div key={src} className="w-28 border border-bone-3 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Image ${i + 1}`} className="h-28 w-full object-contain" />
            <div className="flex justify-between border-t border-bone-3 text-xs">
              {max > 1 && <button type="button" aria-label="Move left" className="px-2 py-1" onClick={() => move(i, -1)}>←</button>}
              <button type="button" className="px-2 py-1 font-semibold text-signal-2" onClick={() => setImages((list) => list.filter((u) => u !== src))}>Remove</button>
              {max > 1 && <button type="button" aria-label="Move right" className="px-2 py-1" onClick={() => move(i, 1)}>→</button>}
            </div>
          </div>
        ))}
        {images.length < max && (
          <label className={`flex h-28 w-28 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-ink/25 text-center text-xs font-semibold hover:border-ink ${busy ? "opacity-50" : ""}`}>
            {busy ? "Uploading…" : "+ Add image"}
            <input type="file" accept="image/png,image/jpeg,image/webp" multiple={max > 1} disabled={busy} className="sr-only" onChange={(e) => { pick(e.target.files); e.target.value = ""; }} />
          </label>
        )}
      </div>
      {help && <p className="mt-1.5 text-xs text-muted">{help}</p>}
      {error && <p role="alert" className="mt-1.5 text-sm font-semibold text-signal-2">{error}</p>}
    </div>
  );
}

export function GraphicUpload() {
  const [aspect, setAspect] = useState(1);
  return (
    <>
      <input type="hidden" name="aspect" value={aspect} />
      <ImagePicker max={1} onSize={(w, h) => setAspect(h / w)} help="PNG with a transparent background works best." />
    </>
  );
}
