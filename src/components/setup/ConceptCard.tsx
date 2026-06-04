// src/components/setup/ConceptCard.tsx — כרטיס קונספט מ-ה-LLM (§6.1)

import { archOf } from "../../data/presets";
import { useStore } from "../../store/useStore";
import type { Concept } from "../../lib/validate";
import { Tag } from "../ui/primitives";

export default function ConceptCard({ concept, index }: { concept: Concept; index: number }) {
  const applyConcept = useStore((s) => s.applyConcept);
  const arch = archOf(concept.suggestedArch);

  return (
    <button
      type="button"
      onClick={() => applyConcept(concept)}
      className="forge-card w-full text-start transition-transform hover:-translate-y-1 hover:border-accent"
    >
      <div className="mb-1.5 flex items-center gap-2.5">
        <span className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-lg text-[0.9rem] font-extrabold text-onAccent [background:linear-gradient(145deg,var(--accent-bright),var(--accent-deep))]">
          {index + 1}
        </span>
        <strong className="text-[1.05rem]">{concept.title}</strong>
      </div>
      {concept.logline && <p className="m-0 mb-2">{concept.logline}</p>}
      <div className="flex flex-wrap gap-1.5 text-[0.8rem]">
        {arch && <Tag>🎬 {arch.label}</Tag>}
        {concept.vibe && <Tag>🎨 {concept.vibe}</Tag>}
      </div>
    </button>
  );
}
