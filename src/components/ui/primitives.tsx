// src/components/ui/primitives.tsx
// רכיבי UI קטנים ומשותפים — chips, כותרות, תגיות, tooltip לפריסטים.

import type { ReactNode } from "react";

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-4 text-xl font-extrabold">{children}</h2>;
}

export function Label({ children }: { children: ReactNode }) {
  return <div className="mb-1.5 text-start text-[0.95rem] font-semibold">{children}</div>;
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="m-0 mb-3 text-[0.82rem] text-textFaint">{children}</p>;
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-borderSoft bg-[var(--accent-faint)] px-2.5 py-0.5 text-[0.8rem] text-text">
      {children}
    </span>
  );
}

type ChipOption = { id: string; label: string; he?: string };

export function ChipRow<T extends ChipOption>({
  options,
  value,
  onChange,
}: {
  options: readonly T[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            title={o.he}
            onClick={() => onChange(o.id)}
            className={
              "rounded-full px-4 py-2 text-[0.88rem] transition-colors " +
              (active
                ? "border border-transparent font-bold text-onAccent shadow-glow [background:linear-gradient(145deg,var(--accent-bright),var(--accent-deep))]"
                : "border border-borderSoft bg-surface font-medium text-textMuted hover:border-accent")
            }
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Tooltip פשוט מבוסס group/title — מציג את שדה ה-he בריחוף (§9). */
export function PresetChip({
  label,
  he,
  active,
  onClick,
}: {
  label: string;
  he?: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <div className="group relative inline-block">
      <button
        type="button"
        onClick={onClick}
        className={
          "rounded-[10px] px-3 py-1.5 text-[0.82rem] transition-colors " +
          (active
            ? "border border-accent bg-[var(--accent-faint)] font-bold text-text"
            : "border border-borderSoft bg-surface2 font-medium text-textMuted hover:border-accent")
        }
      >
        {label}
      </button>
      {he && (
        <span
          role="tooltip"
          className="pointer-events-none absolute bottom-full right-1/2 z-20 mb-2 hidden w-max max-w-[240px] translate-x-1/2 rounded-lg border border-border bg-bg2 px-3 py-2 text-[0.78rem] leading-snug text-textMuted shadow-lg group-hover:block"
        >
          {he}
        </span>
      )}
    </div>
  );
}
