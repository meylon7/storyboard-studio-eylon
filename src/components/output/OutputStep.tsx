// src/components/output/OutputStep.tsx — צעד 3: כל הפרומפטים (§2.3)

import { archOf, labelOf } from "../../data/presets";
import { useStore } from "../../store/useStore";
import { timingOf } from "../../lib/duration";
import { SectionTitle } from "../ui/primitives";
import CopyBlock from "./CopyBlock";
import SegmentList from "./SegmentList";
import BoardImage from "./BoardImage";

export default function OutputStep() {
  const s = useStore();
  const result = s.result;
  const arch = archOf(s.archId);
  if (!result || !arch) return null;

  const timings = timingOf(s.frames);
  const shotList = s.frames
    .map((f, i) => {
      const dia = f.dialogue.trim() ? `\n    🗨 ${f.dialogue.trim()}` : "";
      return `[${i + 1}] ${timings[i]} · קליפ ${f.clipIndex + 1} · ${f.shotType} · ${f.lens} · ${f.movement}\n    ${f.beat.trim() || "(—)"}${dia}`;
    })
    .join("\n\n");

  const presetSummary = [
    labelOf("lighting", s.presets.lighting),
    labelOf("camera", s.presets.camera),
    labelOf("lens", s.presets.lens),
    labelOf("color", s.presets.color),
    labelOf("mood", s.presets.mood),
    labelOf("render", s.presets.render),
  ].join(" · ");

  return (
    <div className="animate-fade-up">
      <SectionTitle>הפרומפטים שלך</SectionTitle>

      <div className="forge-card mb-4">
        <strong className="text-[1.1rem]">{s.title || arch.label}</strong>
        <div className="mt-1.5 text-[0.82rem] text-textFaint">
          {arch.label} · {s.format} · {s.frames.length} פריימים · {result.segments.length} קליפים ·
          ~{result.runtimeSec}s · {result.resolution}
        </div>
        <div className="mt-1.5 text-[0.82rem] text-textMuted">{presetSummary}</div>
        <div className="mt-3 rounded-lg bg-[var(--accent-faint)] px-3 py-2 text-[0.85rem] text-textMuted">
          🛠 {result.workflowNote}
        </div>
      </div>

      <div className="forge-card mb-4">
        <CopyBlock title="🖼 פרומפט לתמונת סטוריבורד" text={result.boardPrompt} />
        <CopyBlock title="🚫 Negative prompt" text={result.negative} />
      </div>

      <div className="forge-card mb-4">
        <div className="mb-3 text-[0.85rem] text-textMuted">
          🎬 פרומפטי Seedance 2.0 — אחד לכל קליפ. הריצו בנפרד וחברו (concat).
        </div>
        <SegmentList segments={result.segments} />
      </div>

      <div className="forge-card mb-4">
        <CopyBlock title="📋 פירוט שוטים (shot list)" text={shotList} mono={false} />
      </div>

      {/* רינדור תמונה — אופציונלי, מאחורי כפתור (§6.3) */}
      <div className="forge-card mb-6">
        <div className="mb-2 text-[0.85rem] font-semibold">רינדור תמונה (אופציונלי)</div>
        <BoardImage boardPrompt={result.boardPrompt} />
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button type="button" onClick={() => s.reset()} className="forge-btn">
          ✦ פרויקט חדש
        </button>
        <button type="button" onClick={() => s.setStep("beats")} className="forge-ghost">
          → חזרה ל-beats
        </button>
      </div>
    </div>
  );
}
