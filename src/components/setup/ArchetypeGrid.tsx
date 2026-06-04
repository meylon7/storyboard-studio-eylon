// src/components/setup/ArchetypeGrid.tsx — בחירת אחד מ-8 סוגי הלוח (§3)

import { ARCHETYPES } from "../../data/presets";
import { useStore } from "../../store/useStore";

export default function ArchetypeGrid() {
  const archId = useStore((s) => s.archId);
  const pickArch = useStore((s) => s.pickArch);

  return (
    <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(220px,1fr))]">
      {ARCHETYPES.map((a) => {
        const active = a.id === archId;
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => pickArch(a.id)}
            className={
              "forge-card text-start " +
              (active ? "border-accent bg-[var(--accent-faint)]" : "hover:border-accent")
            }
          >
            <div className="flex items-baseline justify-between gap-1.5">
              <strong className="text-base">{a.label}</strong>
              <span className="text-[0.7rem] text-textFaint">{a.ex}</span>
            </div>
            <p className="m-0 mt-1.5 text-[0.82rem] leading-relaxed text-textMuted">{a.desc}</p>
            <div className="mt-2 text-[0.72rem] text-textFaint">
              {a.fmt} · {a.frames} פריימים (ברירת מחדל)
            </div>
          </button>
        );
      })}
    </div>
  );
}
