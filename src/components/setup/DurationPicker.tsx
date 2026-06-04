// src/components/setup/DurationPicker.tsx — שני מצבי משך (§5).
// פשוט: סך-הכל שניות → planClips. מתקדם: התלמיד קובע כל קליפ.
// תמיד מציג תצוגה מקדימה של חלוקת הקליפים — הערך החינוכי.

import { useStore, clipPlanOf } from "../../store/useStore";
import { SEEDANCE_MIN } from "../../lib/duration";
import { Label } from "../ui/primitives";

export default function DurationPicker() {
  const duration = useStore((s) => s.duration);
  const setDurationMode = useStore((s) => s.setDurationMode);
  const setSimpleTotal = useStore((s) => s.setSimpleTotal);
  const setClipSeconds = useStore((s) => s.setClipSeconds);
  const addClip = useStore((s) => s.addClip);
  const removeClip = useStore((s) => s.removeClip);

  const plan = clipPlanOf(duration);
  const total = plan.reduce((a, b) => a + b, 0);

  const modeBtn = (mode: "simple" | "advanced", text: string) => {
    const active = duration.mode === mode;
    return (
      <button
        type="button"
        onClick={() => setDurationMode(mode)}
        className={
          "rounded-full px-4 py-1.5 text-[0.85rem] " +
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
    <div>
      <Label>משך הסרטון</Label>
      <div className="mb-3 flex gap-2">
        {modeBtn("simple", "פשוט (סך-הכל)")}
        {modeBtn("advanced", "מתקדם (קליפ-קליפ)")}
      </div>

      {duration.mode === "simple" ? (
        <div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={SEEDANCE_MIN}
              max={90}
              step={1}
              value={duration.totalSec}
              onChange={(e) => setSimpleTotal(Number(e.target.value))}
              className="h-2 flex-1 cursor-pointer appearance-none rounded-full bg-surface2 accent-accent"
            />
            <input
              type="number"
              min={SEEDANCE_MIN}
              max={90}
              value={duration.totalSec}
              onChange={(e) => setSimpleTotal(Number(e.target.value))}
              className="w-20 rounded-lg border border-borderSoft bg-bg2 px-3 py-1.5 text-center text-text"
            />
            <span className="text-[0.85rem] text-textMuted">שניות</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-end gap-2">
          {duration.mode === "advanced" &&
            duration.clips.map((c, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <span className="text-[0.72rem] text-textFaint">קליפ {i + 1}</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={SEEDANCE_MIN}
                    max={15}
                    value={c.seconds}
                    onChange={(e) => setClipSeconds(i, Number(e.target.value))}
                    className="w-16 rounded-lg border border-borderSoft bg-bg2 px-2 py-1.5 text-center text-text"
                  />
                  {duration.clips.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeClip(i)}
                      className="rounded-md border border-borderSoft px-1.5 text-textFaint hover:text-text"
                      title="הסר קליפ"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            ))}
          {duration.mode === "advanced" && duration.clips.length < 6 && (
            <button type="button" onClick={addClip} className="forge-ghost px-3 py-1.5 text-[0.85rem]">
              + קליפ
            </button>
          )}
        </div>
      )}

      {/* תצוגת חלוקת הקליפים — מה שייווצר בפועל ב-Seedance */}
      <div className="mt-3 rounded-xl border border-borderSoft bg-bg2 p-3">
        <div className="mb-2 text-[0.8rem] text-textMuted">
          חלוקה ל-Seedance: <strong className="text-text">{plan.length}</strong> קליפ/ים · סה״כ{" "}
          <strong className="text-text">{total}</strong> שניות · כל קליפ ב-[3,15]
        </div>
        <div className="flex flex-wrap gap-1.5">
          {plan.map((sec, i) => (
            <span
              key={i}
              className="rounded-md border border-borderSoft bg-surface2 px-2.5 py-1 text-[0.8rem] text-text"
            >
              קליפ {i + 1}: {sec}s
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
