// src/store/useStore.ts
// Store יחיד (Zustand). כל הלוגיקה הדטרמיניסטית עוברת דרך פונקציות lib/ הטהורות.

import { create } from "zustand";
import {
  ARCHETYPES,
  archOf,
  type AspectRatio,
  type DiaLang,
  type PresetState,
  type PresetCategory,
} from "../data/presets";
import {
  makeFrames,
  planClips,
  sanitizeClips,
  SEEDANCE_MIN,
  type Frame,
} from "../lib/duration";
import { buildResult, type BuildResult } from "../lib/compose";
import type { Concept, AutoBeat } from "../lib/validate";

export type Step = "setup" | "beats" | "output";
export type BeatsMode = "manual" | "auto";

export type DurationConfig =
  | { mode: "simple"; totalSec: number }
  | { mode: "advanced"; clips: { seconds: number }[] };

const DEFAULT_PRESETS: PresetState = {
  lighting: "golden",
  camera: "anamorphic",
  lens: "35",
  color: "tealorange",
  mood: "epic",
  render: "cinematic",
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
export const MAX_FRAMES = 12;
export const MIN_FRAMES = 1;

export type AppState = {
  step: Step;
  archId: string | null;
  format: AspectRatio;
  diaLang: DiaLang;
  title: string;
  storyFrame: string;
  character: string;
  useChar: boolean;
  presets: PresetState;
  duration: DurationConfig;
  frameCount: number;
  frames: Frame[];
  beatsMode: BeatsMode;
  concepts: Concept[];
  result: BuildResult | null;
  imageUrl: string | null;
  loading: { concepts: boolean; autoBeats: boolean; image: boolean };
  error: string;
};

export type AppActions = {
  setStep: (step: Step) => void;
  pickArch: (id: string) => void;
  setFormat: (f: AspectRatio) => void;
  setDiaLang: (l: DiaLang) => void;
  setTitle: (t: string) => void;
  setStoryFrame: (s: string) => void;
  setCharacter: (c: string) => void;
  setUseChar: (v: boolean) => void;
  setPreset: (cat: PresetCategory, id: string) => void;
  setDurationMode: (mode: "simple" | "advanced") => void;
  setSimpleTotal: (sec: number) => void;
  setClipSeconds: (i: number, sec: number) => void;
  addClip: () => void;
  removeClip: (i: number) => void;
  setFrameCount: (n: number) => void;
  ensureFrames: () => void;
  regenerateFrames: () => void;
  updateFrame: (id: string, patch: Partial<Frame>) => void;
  setBeatsMode: (m: BeatsMode) => void;
  setConcepts: (c: Concept[]) => void;
  applyConcept: (c: Concept) => void;
  applyAutoBeats: (beats: AutoBeat[]) => void;
  build: () => void;
  setLoading: (k: keyof AppState["loading"], v: boolean) => void;
  setError: (e: string) => void;
  setImage: (url: string | null) => void;
  reset: () => void;
};

/** clipPlan נגזר מ-DurationConfig (§5). */
export function clipPlanOf(d: DurationConfig): number[] {
  return d.mode === "simple" ? planClips(d.totalSec) : sanitizeClips(d.clips);
}

const initial: AppState = {
  step: "setup",
  archId: null,
  format: "16:9",
  diaLang: "en",
  title: "",
  storyFrame: "",
  character: "",
  useChar: false,
  presets: { ...DEFAULT_PRESETS },
  duration: { mode: "simple", totalSec: 20 },
  frameCount: 6,
  frames: [],
  beatsMode: "manual",
  concepts: [],
  result: null,
  imageUrl: null,
  loading: { concepts: false, autoBeats: false, image: false },
  error: "",
};

export const useStore = create<AppState & AppActions>((set, get) => ({
  ...initial,

  setStep: (step) => set({ step }),

  pickArch: (id) => {
    const a = archOf(id) ?? ARCHETYPES[0];
    set((s) => ({
      archId: a.id,
      format: a.fmt,
      frameCount: clamp(a.frames, MIN_FRAMES, MAX_FRAMES),
      presets: { ...s.presets, ...a.suggest },
    }));
  },

  setFormat: (format) => set({ format }),
  setDiaLang: (diaLang) => set({ diaLang }),
  setTitle: (title) => set({ title }),
  setStoryFrame: (storyFrame) => set({ storyFrame }),
  setCharacter: (character) => set({ character }),
  setUseChar: (useChar) => set({ useChar }),

  setPreset: (cat, id) => set((s) => ({ presets: { ...s.presets, [cat]: id } })),

  setDurationMode: (mode) =>
    set((s) => {
      if (mode === s.duration.mode) return {};
      if (mode === "simple") return { duration: { mode: "simple", totalSec: 20 } };
      // המרת מצב פשוט → מתקדם: פרק את התקציב לקליפים קיימים
      const plan = clipPlanOf(s.duration);
      return { duration: { mode: "advanced", clips: plan.map((seconds) => ({ seconds })) } };
    }),

  setSimpleTotal: (sec) =>
    set({ duration: { mode: "simple", totalSec: clamp(Math.round(sec), SEEDANCE_MIN, 90) } }),

  setClipSeconds: (i, sec) =>
    set((s) => {
      if (s.duration.mode !== "advanced") return {};
      const clips = s.duration.clips.map((c, idx) =>
        idx === i ? { seconds: clamp(Math.round(sec), SEEDANCE_MIN, 15) } : c,
      );
      return { duration: { mode: "advanced", clips } };
    }),

  addClip: () =>
    set((s) => {
      if (s.duration.mode !== "advanced") return {};
      if (s.duration.clips.length >= 6) return {};
      return { duration: { mode: "advanced", clips: [...s.duration.clips, { seconds: 5 }] } };
    }),

  removeClip: (i) =>
    set((s) => {
      if (s.duration.mode !== "advanced") return {};
      if (s.duration.clips.length <= 1) return {};
      return {
        duration: { mode: "advanced", clips: s.duration.clips.filter((_, idx) => idx !== i) },
      };
    }),

  setFrameCount: (n) => set({ frameCount: clamp(Math.round(n), MIN_FRAMES, MAX_FRAMES) }),

  // יוצר baseline רק אם המבנה לא תואם (כדי לא למחוק עריכות קיימות).
  ensureFrames: () => {
    const s = get();
    const plan = clipPlanOf(s.duration);
    const clipsMatch = s.frames.length > 0 && (Math.max(...s.frames.map((f) => f.clipIndex)) + 1 === plan.length);
    if (s.frames.length !== s.frameCount || !clipsMatch) {
      set({ frames: makeFrames(plan, s.frameCount) });
    }
  },

  regenerateFrames: () => {
    const s = get();
    set({ frames: makeFrames(clipPlanOf(s.duration), s.frameCount) });
  },

  updateFrame: (id, patch) =>
    set((s) => ({ frames: s.frames.map((f) => (f.id === id ? { ...f, ...patch } : f)) })),

  setBeatsMode: (beatsMode) => set({ beatsMode }),

  setConcepts: (concepts) => set({ concepts }),

  applyConcept: (c) =>
    set((s) => {
      const a = archOf(c.suggestedArch) ?? ARCHETYPES[0];
      return {
        archId: a.id,
        format: a.fmt,
        frameCount: clamp(a.frames, MIN_FRAMES, MAX_FRAMES),
        title: s.title || c.title,
        presets: { ...s.presets, ...a.suggest, ...c.suggestedPresets },
      };
    }),

  // ה-LLM מספק רק תוכן דרמטי; durationSec/lens/clipIndex נשארים מחושבים (§6.2).
  applyAutoBeats: (beats) => {
    const s = get();
    const plan = clipPlanOf(s.duration);
    const base = makeFrames(plan, s.frameCount);
    const frames = base.map((f, i) => {
      const b = beats[i];
      if (!b) return f; // ריפוד: אם ה-LLM החזיר פחות, baseline נשמר
      return { ...f, shotType: b.shotType, movement: b.movement, beat: b.beat, dialogue: b.dialogue };
    });
    set({ frames });
  },

  build: () => {
    const s = get();
    const arch = archOf(s.archId);
    if (!arch) {
      set({ error: "בחרו סוג לוח קודם." });
      return;
    }
    const plan = clipPlanOf(s.duration);
    const frames = s.frames.length ? s.frames : makeFrames(plan, s.frameCount);
    const result = buildResult(
      {
        arch,
        format: s.format,
        presets: s.presets,
        title: s.title,
        useChar: s.useChar,
        character: s.character,
        frames,
      },
      plan,
    );
    set({ frames, result, step: "output", error: "" });
  },

  setLoading: (k, v) => set((s) => ({ loading: { ...s.loading, [k]: v } })),
  setError: (error) => set({ error }),
  setImage: (imageUrl) => set({ imageUrl }),

  reset: () => set({ ...initial, presets: { ...DEFAULT_PRESETS } }),
}));
