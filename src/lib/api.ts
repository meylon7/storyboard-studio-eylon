// src/lib/api.ts
// הגשר היחיד מהלקוח ל-LLM — דרך edge function בלבד. *אין* כאן מפתחות ולא קריאה
// ישירה ל-gateway (§1, §2). כתובת ה-function נקבעת מ-VITE_GENERATE_URL (URL ציבורי,
// לא סוד) עם fallback ל-/api/generate (פרוקסי/Vercel) או נתיב ה-Supabase המקומי.

import type { PresetState, AspectRatio, DiaLang } from "../data/presets";

const GENERATE_URL: string =
  (import.meta.env.VITE_GENERATE_URL as string | undefined) || "/functions/v1/generate";

export class AIError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "AIError";
  }
}

type ConceptsPayload = {
  storyFrame: string;
  format: AspectRatio;
  archLabel: string;
  diaLang: DiaLang;
};

type AutoBeatsPayload = {
  storyFrame: string;
  title: string;
  frameCount: number;
  clipPlan: number[];
  archLabel: string;
  presets: PresetState;
  diaLang: DiaLang;
  useChar: boolean;
  character: string;
};

type ImagePayload = { storyboard_image_prompt: string };

type TaskMap = {
  concepts: ConceptsPayload;
  autoBeats: AutoBeatsPayload;
  image: ImagePayload;
};

async function call<T extends keyof TaskMap>(task: T, payload: TaskMap[T]): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(GENERATE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, payload }),
    });
  } catch (e) {
    throw new AIError("network error: " + String((e as Error)?.message || e), 0);
  }

  if (!res.ok) {
    let detail = "";
    try {
      detail = ((await res.json()) as { error?: string }).error || "";
    } catch {
      /* ignore */
    }
    throw new AIError(detail || `HTTP ${res.status}`, res.status);
  }
  return res.json();
}

export const generateConcepts = (p: ConceptsPayload) => call("concepts", p);
export const generateAutoBeats = (p: AutoBeatsPayload) => call("autoBeats", p);
export const generateImage = (p: ImagePayload) => call("image", p);
