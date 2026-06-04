// src/components/beats/BeatsStep.tsx — צעד 2: מילוי ה-beats, ידני או אוטומטי (§2.2)

import { useEffect } from "react";
import { archOf } from "../../data/presets";
import { useStore, clipPlanOf } from "../../store/useStore";
import { timingOf } from "../../lib/duration";
import { generateAutoBeats, AIError } from "../../lib/api";
import { validateAutoBeats } from "../../lib/validate";
import { SectionTitle, Hint } from "../ui/primitives";
import BeatsModeToggle from "./BeatsModeToggle";
import StoryFrameInput from "./StoryFrameInput";
import FrameCard from "./FrameCard";

export default function BeatsStep() {
  const s = useStore();
  const ensureFrames = useStore((st) => st.ensureFrames);

  useEffect(() => {
    ensureFrames();
  }, [ensureFrames]);

  const timings = timingOf(s.frames);
  const arch = archOf(s.archId);

  async function onAutoGenerate() {
    if (!arch) return;
    if (s.storyFrame.trim().length < 8) return s.setError("כתבו מסגרת סיפור מפורטת יותר ל-AI 🙂");
    s.setError("");
    s.setLoading("autoBeats", true);
    try {
      const raw = await generateAutoBeats({
        storyFrame: s.storyFrame.trim(),
        title: s.title,
        frameCount: s.frameCount,
        clipPlan: clipPlanOf(s.duration),
        archLabel: arch.label,
        presets: s.presets,
        diaLang: s.diaLang,
        useChar: s.useChar,
        character: s.character,
      });
      s.applyAutoBeats(validateAutoBeats(raw));
    } catch (e) {
      const err = e as AIError;
      if (err.status === 402)
        s.setError("נגמרה יתרת ה-AI להיום. אפשר להמשיך במצב ידני — כל השוטים פתוחים לעריכה.");
      else s.setError("שגיאה בייצור ה-beats. עברו למצב ידני או נסו שוב. (" + err.message + ")");
    } finally {
      s.setLoading("autoBeats", false);
    }
  }

  return (
    <div className="animate-fade-up">
      <SectionTitle>מילוי השוטים (beats)</SectionTitle>

      <div className="forge-card mb-4">
        <BeatsModeToggle />
        {s.beatsMode === "auto" && (
          <div className="mt-4">
            <StoryFrameInput />
            <Hint>ה-AI כותב רק תוכן (סוג שוט, תנועה, פעולה, דיאלוג). הטיימינג והעדשות מחושבים אצלנו. אחרי הייצור — כל שדה פתוח לעריכה.</Hint>
            <button
              type="button"
              onClick={onAutoGenerate}
              disabled={s.loading.autoBeats}
              className="forge-btn mt-1"
            >
              {s.loading.autoBeats ? "מייצר beats…" : "✦ ייצר beats אוטומטית"}
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-3">
        {s.frames.map((f, i) => (
          <FrameCard key={f.id} frame={f} index={i} timing={timings[i]} />
        ))}
      </div>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <button type="button" onClick={() => s.build()} className="forge-btn">
          ✦ צור פרומפטים
        </button>
        <button type="button" onClick={() => s.setStep("setup")} className="forge-ghost">
          → חזרה להגדרות
        </button>
      </div>
    </div>
  );
}
