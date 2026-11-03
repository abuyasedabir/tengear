/** Simple labelled inputs shared by the admin forms. */
type FieldProps = { label: string; name: string; defaultValue?: string | number | null; hint?: string; required?: boolean; type?: string; placeholder?: string; className?: string };

export function Field({ label, name, defaultValue, hint, required, type = "text", placeholder, className }: FieldProps) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="field-label">{label}</span>
      <input name={name} type={type} defaultValue={defaultValue ?? ""} required={required} placeholder={placeholder} className="field" />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function TextArea({ label, name, defaultValue, hint, rows = 3, className }: Omit<FieldProps, "type"> & { rows?: number }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="field-label">{label}</span>
      <textarea name={name} rows={rows} defaultValue={defaultValue ?? ""} className="field" />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Select({ label, name, defaultValue, options, hint, className }: Omit<FieldProps, "type"> & { options: { value: string | number; label: string }[] }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="field-label">{label}</span>
      <select name={name} defaultValue={defaultValue ?? ""} className="field">
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Check({ label, name, defaultChecked, value }: { label: string; name: string; defaultChecked?: boolean; value?: string }) {
  return (
    <label className="flex min-h-9 items-center gap-2 text-sm font-medium">
      <input type="checkbox" name={name} value={value} defaultChecked={defaultChecked} className="h-4 w-4 accent-[#FF6A1A]" /> {label}
    </label>
  );
}

export function Card({ title, description, children, className }: { title?: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`border border-ink/10 bg-white p-5 ${className ?? ""}`}>
      {title && <h2 className="text-lg font-bold">{title}</h2>}
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      <div className={title || description ? "mt-4" : ""}>{children}</div>
    </section>
  );
}

export function PageTitle({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="display text-5xl md:text-6xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-muted">{description}</p>}
      </div>
      {action}
    </header>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-[#d49a2a]/25 text-ink",
  confirmed: "bg-[#8fb6d1]/40 text-ink",
  printing: "bg-[#8fb6d1]/40 text-ink",
  shipped: "bg-bottle/15 text-bottle",
  delivered: "bg-bottle text-bone",
  cancelled: "bg-signal/15 text-signal-2",
  unpaid: "bg-bone-2 text-ink",
  awaiting_verification: "bg-[#d49a2a]/25 text-ink",
  paid: "bg-bottle/15 text-bottle",
  refunded: "bg-signal/15 text-signal-2",
};

export function Pill({ status, label }: { status: string; label: string }) {
  return <span className={`inline-block whitespace-nowrap px-2 py-0.5 text-xs font-semibold ${STATUS_STYLES[status] ?? "bg-bone-2"}`}>{label}</span>;
}
