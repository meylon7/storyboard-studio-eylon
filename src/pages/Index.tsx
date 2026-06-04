// src/pages/Index.tsx — העמוד הראשי. ניווט בין 3 הצעדים (§2).

import { useStore } from "../store/useStore";
import StepBar from "../components/StepBar";
import SetupStep from "../components/setup/SetupStep";
import BeatsStep from "../components/beats/BeatsStep";
import OutputStep from "../components/output/OutputStep";

export default function Index() {
  const step = useStore((s) => s.step);
  const error = useStore((s) => s.error);

  return (
    <div dir="rtl" lang="he" className="relative min-h-screen px-4 pb-16 pt-6">
      <div className="forge-bg-glow pointer-events-none fixed inset-0 z-0" />
      <div className="relative z-10 mx-auto max-w-[980px]">
        <header className="mb-6 text-center">
          <div className="text-[0.7rem] uppercase tracking-[0.4em] text-textFaint">m.eylon studio</div>
          <h1 className="my-1 bg-gradient-to-l from-accentBright to-accentDeep bg-clip-text text-[clamp(1.8rem,5vw,2.8rem)] font-black text-transparent">
            Storyboard By Studio Eylon
          </h1>
          <p className="m-0 text-[0.95rem] text-textMuted">
            הגדרות → beats (ידני/AI) → פרומפט סטוריבורד + פרומפטי Seedance 2.0
          </p>
        </header>

        <StepBar step={step} />

        {error && (
          <div className="my-4 rounded-xl border border-[oklch(55%_0.18_28)] bg-[oklch(30%_0.12_28/30%)] px-4 py-3 text-[oklch(85%_0.08_28)]">
            {error}
          </div>
        )}

        {step === "setup" && <SetupStep />}
        {step === "beats" && <BeatsStep />}
        {step === "output" && <OutputStep />}
      </div>
    </div>
  );
}
