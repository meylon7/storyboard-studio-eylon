// src/lib/compose.ts
// הרכבת הפרומפטים — דטרמיניסטית, *לא* LLM (§7). זו הליבה החינוכית:
// התלמיד רואה בדיוק מאילו רכיבים הפרומפט מורכב.

import {
  labelOf,
  type Archetype,
  type AspectRatio,
  type PresetState,
} from "../data/presets";
import { localTimingOf, timingOf, runtimeOf, type Frame } from "./duration";

/** קבוע — הדברים שאסור שיופיעו בתמונת הסטוריבורד / בפוטג'. §7.3 */
export const NEGATIVE =
  "storyboard borders, grid lines, panel numbers, caption text, split frames, watermark, " +
  "text overlay, distorted anatomy, extra limbs, low quality, blurry";

export type Segment = {
  index: number;
  durationSec: number;
  covers: string;
  prompt: string;
};

export type BuildResult = {
  boardPrompt: string;
  negative: string;
  segments: Segment[];
  runtimeSec: number;
  resolution: string;
  workflowNote: string;
};

/** "lighting Golden Hour · camera Static Tripod · ..." — מחרוזת הפריסטים לפרומפט. */
function presetClause(p: PresetState): string {
  return [
    `lighting ${labelOf("lighting", p.lighting)}`,
    `camera ${labelOf("camera", p.camera)}`,
    `lens ${labelOf("lens", p.lens)}`,
    `color ${labelOf("color", p.color)}`,
    `mood ${labelOf("mood", p.mood)}`,
    `render ${labelOf("render", p.render)}`,
  ].join(" · ");
}

/** מורה למחולל הוידאו לרנדר פוטג' מלא, לא את ה-sheet. */
function antiLeakLine(format: AspectRatio): string {
  return `Use the reference image only for character identity and per-shot framing. Render each shot as full-bleed cinematic footage filling the entire ${format} frame edge-to-edge — do NOT show the storyboard sheet, panel borders, numbers, captions, or grid.`;
}

export type ComposeInput = {
  arch: Archetype;
  format: AspectRatio;
  presets: PresetState;
  title: string;
  useChar: boolean;
  character: string;
  frames: Frame[];
};

/** §7.1 — פרומפט תמונת הסטוריבורד (לוח אחד, כל הפאנלים). */
export function composeBoardPrompt(input: ComposeInput): string {
  const { arch, format, presets, title, useChar, character, frames } = input;
  const n = frames.length;
  const timings = timingOf(frames);

  const charLine =
    useChar && character.trim()
      ? `A consistent main character appears across all panels: "${character.trim()}". ` +
        `Describe this character identically in every panel — identity/wardrobe drift is the #1 failure mode.`
      : `Keep subject styling internally consistent across all panels.`;

  const panels = frames
    .map((f, i) => {
      const dia = f.dialogue.trim() ? ` · dialogue: "${f.dialogue.trim()}"` : "";
      const beat = f.beat.trim() || "(action TBD)";
      return `Panel ${i + 1} [${timings[i]}]: ${f.shotType} · ${f.lens} · ${f.movement} — ${beat}${dia}`;
    })
    .join("\n");

  const titleLine = title.trim() ? `Project title header: "${title.trim()}". ` : "";

  return [
    arch.layout,
    `Aspect ratio ${format}.`,
    presetClause(presets) + ".",
    titleLine + charLine,
    `Numbered storyboard sheet, exactly ${n} panels:`,
    panels,
  ].join("\n\n");
}

/** §7.2 — פרומפטי Seedance: אחד לכל קליפ (לא "5 שוטים לקבוצה"). */
export function composeSegments(input: ComposeInput, clipPlan: number[]): Segment[] {
  const { format, presets, useChar, character, frames } = input;
  const anti = antiLeakLine(format);
  const charRef =
    useChar && character.trim()
      ? `\nCharacter (keep identical to the reference): ${character.trim()}.`
      : "";
  const presetLine = `Aspect ${format} · ${presetClause(presets)} · 1080p`;
  const local = localTimingOf(frames);

  return clipPlan.map((clipSec, ci) => {
    // השוטים ששייכים לקליפ הזה בלבד
    const idxs = frames
      .map((f, i) => ({ f, i }))
      .filter((x) => x.f.clipIndex === ci);

    const firstShot = idxs.length ? idxs[0].i + 1 : 0;
    const lastShot = idxs.length ? idxs[idxs.length - 1].i + 1 : 0;

    const shots = idxs
      .map(({ f, i }, localI) => {
        const dia = f.dialogue.trim() ? ` Dialogue: "${f.dialogue.trim()}"` : "";
        const beat = f.beat.trim() || "(action TBD)";
        return `Shot ${localI + 1} [${local[i]}] — ${f.shotType} · ${f.lens} · ${f.movement}: ${beat}${dia}`;
      })
      .join("\n");

    const continueLine =
      ci > 0 ? "\n\nContinue seamlessly from the previous clip (match-cut, consistent light & character)." : "";

    const prompt =
      `${anti}${charRef}\n${presetLine}\n\n` +
      `Clip ${ci + 1}/${clipPlan.length} · ${clipSec}s\n\n` +
      `${shots}${continueLine}`;

    return {
      index: ci,
      durationSec: clipSec,
      covers: `shots ${firstShot}-${lastShot}`,
      prompt,
    };
  });
}

/** מרכיב את כל הפלט מתוך ה-frames + clipPlan. */
export function buildResult(input: ComposeInput, clipPlan: number[]): BuildResult {
  return {
    boardPrompt: composeBoardPrompt(input),
    negative: NEGATIVE,
    segments: composeSegments(input, clipPlan),
    runtimeSec: runtimeOf(clipPlan),
    resolution: "1080p",
    workflowNote:
      "העלו את תמונת הסטוריבורד כ-reference, הריצו כל קליפ בנפרד ב-Seedance 2.0, וחברו (concat) לסרטון אחד.",
  };
}
