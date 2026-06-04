// src/lib/validate.ts
// ולידציה/קואורסיה של פלט ה-LLM. עיקרון-על: אף פעם לא לקרוס — אם ערך לא חוקי,
// ממפים לברירת מחדל (§6.1, §8). מיושם גם בשרת, וגם כאן כהגנת-עומק בלקוח.

import {
  ARCHETYPES,
  PRESETS,
  SHOT_TYPES,
  MOVEMENTS,
  type PresetState,
  type ShotType,
  type Movement,
} from "../data/presets";

export type Concept = {
  title: string;
  logline: string;
  suggestedArch: string;
  suggestedPresets: Partial<PresetState>;
  vibe: string;
};

export type AutoBeat = {
  shotType: ShotType;
  movement: Movement;
  beat: string;
  dialogue: string;
};

const archIds = new Set(ARCHETYPES.map((a) => a.id));

const PRESET_CATEGORIES: (keyof PresetState)[] = [
  "lighting",
  "camera",
  "lens",
  "color",
  "mood",
  "render",
];

const validPresetId = (cat: keyof PresetState, id: unknown): string | undefined => {
  if (typeof id !== "string") return undefined;
  return PRESETS[cat]?.some((p) => p.id === id) ? id : undefined;
};

/** מנקה אובייקט פריסטים חלקי מ-LLM — שומר רק ערכים חוקיים. */
export function coercePresets(raw: unknown): Partial<PresetState> {
  const out: Partial<PresetState> = {};
  if (!raw || typeof raw !== "object") return out;
  PRESET_CATEGORIES.forEach((cat) => {
    const v = validPresetId(cat, (raw as Record<string, unknown>)[cat]);
    if (v) out[cat] = v;
  });
  return out;
}

/** מוודא בדיוק 3 קונספטים תקפים; arch לא חוקי → ברירת מחדל. */
export function validateConcepts(raw: unknown): Concept[] {
  const arr = (raw as { concepts?: unknown[] })?.concepts;
  if (!Array.isArray(arr)) throw new Error("missing concepts array");
  const concepts = arr.slice(0, 3).map((c): Concept => {
    const o = (c ?? {}) as Record<string, unknown>;
    const arch = typeof o.suggestedArch === "string" && archIds.has(o.suggestedArch)
      ? o.suggestedArch
      : ARCHETYPES[0].id;
    return {
      title: String(o.title ?? "קונספט").slice(0, 120),
      logline: String(o.logline ?? "").slice(0, 300),
      suggestedArch: arch,
      suggestedPresets: coercePresets(o.suggestedPresets),
      vibe: String(o.vibe ?? "").slice(0, 200),
    };
  });
  if (concepts.length === 0) throw new Error("no valid concepts");
  return concepts;
}

const shotSet = new Set<string>(SHOT_TYPES);
const moveSet = new Set<string>(MOVEMENTS);

/** מנקה beats מ-LLM; shotType/movement לא חוקיים → ברירת מחדל. אורך מותאם ב-store. */
export function validateAutoBeats(raw: unknown): AutoBeat[] {
  const arr = (raw as { frames?: unknown[] })?.frames;
  if (!Array.isArray(arr)) throw new Error("missing frames array");
  return arr.map((f): AutoBeat => {
    const o = (f ?? {}) as Record<string, unknown>;
    const st = typeof o.shotType === "string" && shotSet.has(o.shotType)
      ? (o.shotType as ShotType)
      : "MEDIUM";
    const mv = typeof o.movement === "string" && moveSet.has(o.movement)
      ? (o.movement as Movement)
      : "STATIC";
    return {
      shotType: st,
      movement: mv,
      beat: String(o.beat ?? "").slice(0, 400),
      dialogue: String(o.dialogue ?? "").slice(0, 300),
    };
  });
}

/** ניקוי JSON מ-LLM: הסרת ```json``` ולכידת האובייקט בלבד. */
export function parseJSON(raw: string): unknown {
  const c = raw.replace(/```json|```/g, "").trim();
  const s = c.indexOf("{");
  const e = c.lastIndexOf("}");
  if (s === -1 || e === -1) throw new Error("no JSON in response");
  return JSON.parse(c.slice(s, e + 1));
}
