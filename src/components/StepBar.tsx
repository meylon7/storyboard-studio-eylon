// src/components/StepBar.tsx — "1. הגדרות · 2. beats · 3. פרומפטים" (§2)

import type { Step } from "../store/useStore";

const STEPS: { id: Step; label: string }[] = [
  { id: "setup", label: "הגדרות" },
  { id: "beats", label: "beats" },
  { id: "output", label: "פרומפטים" },
];

export default function StepBar({ step }: { step: Step }) {
  const idx = STEPS.findIndex((s) => s.id === step);
  return (
    <div className="m-0 mb-6 flex flex-wrap justify-center gap-1.5">
      {STEPS.map((s, i) => {
        const reached = i <= idx;
        const current = i === idx;
        return (
          <div
            key={s.id}
            className={
              "rounded-full border px-3.5 py-1 text-[0.8rem] " +
              (reached ? "bg-[var(--accent-faint)] text-accentBright" : "bg-surface text-textFaint") +
              " " +
              (current ? "border-accent font-bold" : "border-borderSoft font-medium")
            }
          >
            {i + 1}. {s.label}
          </div>
        );
      })}
    </div>
  );
}
