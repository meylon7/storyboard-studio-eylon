// src/components/setup/SetupStep.tsx — צעד 1: לוח + פריסטים + משך + קונספטים (§2.1)

import { DIA_LANGS, PRESETS, archOf } from "../../data/presets";
import { useStore, MAX_FRAMES } from "../../store/useStore";
import { clipPlanOf } from "../../store/useStore";
import { generateConcepts, AIError } from "../../lib/api";
import { validateConcepts } from "../../lib/validate";
import { SectionTitle, Label, Hint, ChipRow } from "../ui/primitives";
import ArchetypeGrid from "./ArchetypeGrid";
import PresetGroup from "./PresetGroup";
import DurationPicker from "./DurationPicker";
import ConceptCard from "./ConceptCard";

const FRAME_OPTIONS = Array.from({ length: MAX_FRAMES - 2 }, (_, i) => i + 3); // 3..12

export default function SetupStep() {
  const s = useStore();
  const arch = archOf(s.archId);

  async function onSuggestConcepts() {
    if (!arch) return s.setError("בחרו סוג לוח קודם.");
    if (s.storyFrame.trim().length < 8) return s.setError("כתבו מסגרת סיפור קצת יותר מפורטת 🙂");
    s.setError("");
    s.setLoading("concepts", true);
    try {
      const raw = await generateConcepts({
        storyFrame: s.storyFrame.trim(),
        format: s.format,
        archLabel: arch.label,
        diaLang: s.diaLang,
      });
      s.setConcepts(validateConcepts(raw));
    } catch (e) {
      const err = e as AIError;
      if (err.status === 402)
        s.setError("נגמרה יתרת ה-AI להיום. אפשר להמשיך ידנית — בחרו פריסטים והמשיכו ל-beats.");
      else s.setError("שגיאה ביצירת הקונספטים. אפשר להמשיך ידנית. (" + err.message + ")");
    } finally {
      s.setLoading("concepts", false);
    }
  }

  function onContinue() {
    if (!arch) return s.setError("בחרו סוג לוח קודם.");
    const plan = clipPlanOf(s.duration);
    if (plan.reduce((a, b) => a + b, 0) < 3) return s.setError("מינימום 3 שניות.");
    s.setError("");
    s.ensureFrames();
    s.setStep("beats");
  }

  return (
    <div className="animate-fade-up">
      <SectionTitle>בחרו סוג לוח סטוריבורד</SectionTitle>
      <ArchetypeGrid />

      {arch && (
        <>
          <div className="forge-card mt-5">
            <Label>שם הפרויקט (אופציונלי)</Label>
            <input
              value={s.title}
              onChange={(e) => s.setTitle(e.target.value)}
              placeholder="כותרת שתופיע בראש הלוח"
              className="mb-4 w-full rounded-xl border border-borderSoft bg-bg2 px-4 py-2.5 text-text"
            />

            <Label>מסגרת הסיפור</Label>
            <textarea
              value={s.storyFrame}
              onChange={(e) => s.setStoryFrame(e.target.value)}
              rows={3}
              placeholder={`ספרו את הרעיון המרכזי של הסרטון (משמש גם להצעת קונספטים וגם ל-beats אוטומטי)…`}
              className="w-full resize-y rounded-xl border border-borderSoft bg-bg2 px-4 py-3 text-base leading-relaxed text-text"
            />

            <div className="mt-4">
              <Label>פורמט</Label>
              <ChipRow options={PRESETS.format} value={s.format} onChange={(v) => s.setFormat(v as never)} />
            </div>

            <div className="mt-4">
              <Label>שפת הדיאלוג בסרטון</Label>
              <ChipRow options={DIA_LANGS} value={s.diaLang} onChange={(v) => s.setDiaLang(v as never)} />
            </div>

            <div className="mt-5">
              <DurationPicker />
            </div>

            <div className="mt-5">
              <Label>כמה פריימים (שוטים)?</Label>
              <div className="flex flex-wrap gap-2">
                {FRAME_OPTIONS.map((n) => {
                  const active = n === s.frameCount;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => s.setFrameCount(n)}
                      className={
                        "h-11 w-11 rounded-xl font-bold " +
                        (active
                          ? "border border-transparent text-onAccent shadow-glow [background:linear-gradient(145deg,var(--accent-bright),var(--accent-deep))]"
                          : "border border-border bg-surface2 text-textMuted")
                      }
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={s.useChar}
                  onChange={(e) => s.setUseChar(e.target.checked)}
                  className="h-[18px] w-[18px] accent-accent"
                />
                <span className="font-semibold">דמות עקבית בין כל הפריימים (anchor)</span>
              </label>
              {s.useChar && (
                <textarea
                  value={s.character}
                  onChange={(e) => s.setCharacter(e.target.value)}
                  rows={2}
                  placeholder="תיאור הדמות לעקביות: שם, גיל, מראה, לבוש…"
                  className="mt-2.5 w-full resize-y rounded-xl border border-borderSoft bg-bg2 px-4 py-2.5 text-[0.95rem] text-text"
                />
              )}
            </div>
          </div>

          <div className="forge-card mt-4">
            <Label>פריסטים</Label>
            <Hint>טענתי את המלצות הארכיטיפ. אפשר לעקוף כל אחת — ריחוף על פריסט מציג הסבר.</Hint>
            <PresetGroup title="תאורה" cat="lighting" />
            <PresetGroup title="סגנון מצלמה" cat="camera" />
            <PresetGroup title="עדשה" cat="lens" />
            <PresetGroup title="גרידינג צבע" cat="color" />
            <PresetGroup title="מצב-רוח" cat="mood" />
            <PresetGroup title="סגנון רינדור" cat="render" last />
          </div>

          {/* כרטיס concept — חלק מ-setup, לא צעד נפרד (§2) */}
          <div className="forge-card mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Label>לא בטוחים בכיוון?</Label>
                <Hint>תנו ל-AI להציע 3 קונספטים מובחנים מתוך מסגרת הסיפור. בחירה ממלאת את ההגדרות.</Hint>
              </div>
              <button
                type="button"
                onClick={onSuggestConcepts}
                disabled={s.loading.concepts}
                className="forge-btn"
              >
                {s.loading.concepts ? "חושב על קונספטים…" : "✦ הצע לי 3 קונספטים"}
              </button>
            </div>
            {s.concepts.length > 0 && (
              <div className="mt-4 grid gap-3">
                {s.concepts.map((c, i) => (
                  <ConceptCard key={i} concept={c} index={i} />
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            <button type="button" onClick={onContinue} className="forge-btn">
              המשך ל-beats ←
            </button>
          </div>
        </>
      )}
    </div>
  );
}
