// src/components/beats/StoryFrameInput.tsx — עריכת מסגרת הסיפור לפני ייצור אוטומטי.

import { useStore } from "../../store/useStore";
import { Label } from "../ui/primitives";

export default function StoryFrameInput() {
  const storyFrame = useStore((s) => s.storyFrame);
  const setStoryFrame = useStore((s) => s.setStoryFrame);
  return (
    <div>
      <Label>מסגרת הסיפור (בסיס ל-beats האוטומטי)</Label>
      <textarea
        value={storyFrame}
        onChange={(e) => setStoryFrame(e.target.value)}
        rows={3}
        placeholder="תארו את הסיפור — ה-AI יפרק אותו לשוטים…"
        className="w-full resize-y rounded-xl border border-borderSoft bg-bg2 px-4 py-3 text-base leading-relaxed text-text"
      />
    </div>
  );
}
