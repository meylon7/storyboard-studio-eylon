// src/components/setup/PresetGroup.tsx — קבוצת פריסטים אחת עם tooltips (§9)

import { PRESETS, type PresetCategory } from "../../data/presets";
import { useStore } from "../../store/useStore";
import { PresetChip } from "../ui/primitives";

export default function PresetGroup({
  title,
  cat,
  last,
}: {
  title: string;
  cat: PresetCategory;
  last?: boolean;
}) {
  const value = useStore((s) => s.presets[cat]);
  const setPreset = useStore((s) => s.setPreset);

  return (
    <div className={last ? "" : "mb-[1.1rem]"}>
      <div className="mb-1.5 text-[0.82rem] font-semibold text-textMuted">{title}</div>
      <div className="flex flex-wrap gap-[7px]">
        {PRESETS[cat].map((p) => (
          <PresetChip
            key={p.id}
            label={p.label}
            he={p.he}
            active={value === p.id}
            onClick={() => setPreset(cat, p.id)}
          />
        ))}
      </div>
    </div>
  );
}
