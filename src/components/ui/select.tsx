export interface SelectOption {
  value: string;
  label: string;
}

/** Labeled native select, styled to match the dashboard. Works in client pages. */
export function Select({
  label,
  value,
  options,
  onChange,
  className = "",
}: {
  label?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      {label && (
        <span className="text-[11px] font-medium tracking-wide text-faint uppercase">
          {label}
        </span>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 min-w-[8rem] rounded-lg border border-border bg-surface px-3 text-sm text-foreground shadow-sm transition-colors hover:border-border-strong focus:border-brand focus:ring-2 focus:ring-brand-soft focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
