// src/components/beats/BeatsModeToggle.tsx — מעבר ידני/אוטומטי (§2.2)

import { useStore, type BeatsMode } from "../../store/useStore";

export default function BeatsModeToggle() {
  const beatsMode = useStore((s) => s.beatsMode);
  const setBeatsMode = useStore((s) => s.setBeatsMode);

  const btn = (mode: BeatsMode, text: string) => {
    const active = beatsMode === mode;
    return (
      <button
        type="button"
        onClick={() => setBeatsMode(mode)}
        className={
          "flex-1 rounded-full px-4 py-2 text-[0.9rem] " +
          (active
            ? "border border-transparent font-bold text-onAccent shadow-glow [background:linear-gradient(145deg,var(--accent-bright),var(--accent-deep))]"
            : "border border-borderSoft bg-surface font-medium text-textMuted")
        }
      >
        {text}
      </button>
    );
  };

  return (
    <div className="flex gap-2 rounded-full border border-borderSoft bg-bg2 p-1">
      {btn("manual", "✍️ ידני")}
      {btn("auto", "✦ אוטומטי (AI)")}
    </div>
  );
}
