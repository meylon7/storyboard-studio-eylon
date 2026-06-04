// src/components/beats/FrameCard.tsx — עריכת שוט יחיד. אותו רכיב למצב ידני ואוטומטי (§6.2).
// key חיצוני = frame.id (לא index — §11 באג #1). durationSec מחושב, לא נערך.

import { SHOT_TYPES, MOVEMENTS, LENSES } from "../../data/presets";
import { useStore } from "../../store/useStore";
import type { Frame } from "../../lib/duration";

const fieldCls =
  "rounded-lg border border-borderSoft bg-bg2 px-2.5 py-1.5 text-[0.85rem] text-text";

export default function FrameCard({
  frame,
  index,
  timing,
}: {
  frame: Frame;
  index: number;
  timing: string;
}) {
  const updateFrame = useStore((s) => s.updateFrame);

  return (
    <div className="forge-card">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg text-[0.85rem] font-extrabold text-onAccent [background:linear-gradient(145deg,var(--accent-bright),var(--accent-deep))]">
            {index + 1}
          </span>
          <span className="text-[0.8rem] text-textFaint">
            קליפ {frame.clipIndex + 1} · {timing} · {frame.durationSec}s
          </span>
        </div>
      </div>

      <div className="mb-2 flex flex-wrap gap-2">
        <label className="flex flex-col gap-1 text-[0.72rem] text-textFaint">
          סוג שוט
          <select
            value={frame.shotType}
            onChange={(e) => updateFrame(frame.id, { shotType: e.target.value as never })}
            className={fieldCls}
          >
            {SHOT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-[0.72rem] text-textFaint">
          תנועת מצלמה
          <select
            value={frame.movement}
            onChange={(e) => updateFrame(frame.id, { movement: e.target.value as never })}
            className={fieldCls}
          >
            {MOVEMENTS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-[0.72rem] text-textFaint">
          עדשה
          <select
            value={frame.lens}
            onChange={(e) => updateFrame(frame.id, { lens: e.target.value })}
            className={fieldCls}
          >
            {LENSES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </label>
      </div>

      <textarea
        value={frame.beat}
        onChange={(e) => updateFrame(frame.id, { beat: e.target.value })}
        rows={2}
        placeholder="תיאור הפעולה בשוט (אנגלית מומלץ)…"
        dir="ltr"
        className="mb-2 w-full resize-y rounded-lg border border-borderSoft bg-bg2 px-3 py-2 text-left text-[0.9rem] text-text"
      />
      <input
        value={frame.dialogue}
        onChange={(e) => updateFrame(frame.id, { dialogue: e.target.value })}
        placeholder="דיאלוג (אופציונלי)…"
        dir="ltr"
        className="w-full rounded-lg border border-borderSoft bg-bg2 px-3 py-2 text-left text-[0.9rem] text-text"
      />
    </div>
  );
}
