// src/lib/duration.ts
// ליבת חלוקת הזמן. Seedance: 3–15 שניות לקליפ. סרטון ארוך = כמה קליפים (concat).
// פונקציות טהורות — ניתנות לבדיקה ללא React.

import { nanoid } from "nanoid";
import { lensForShot, type ShotType, type Movement } from "../data/presets";

export const SEEDANCE_MIN = 3;
export const SEEDANCE_MAX = 15;
export const TOTAL_MAX = 90;

export type Frame = {
  id: string; // nanoid — מפתח יציב ל-React, לא index! (§11 באג #1)
  shotType: ShotType;
  lens: string;
  movement: Movement;
  durationSec: number;
  beat: string;
  dialogue: string;
  clipIndex: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** מצב פשוט: משך כולל → מערך משכי קליפים, כל אחד ב-[3,15]. */
export function planClips(totalSec: number): number[] {
  const total = clamp(Math.round(totalSec), SEEDANCE_MIN, TOTAL_MAX);
  const numClips = Math.ceil(total / SEEDANCE_MAX);
  const base = Math.floor(total / numClips);
  let remainder = total - base * numClips;
  const clips = Array.from({ length: numClips }, () => base);
  for (let i = 0; i < clips.length && remainder > 0; i++, remainder--) clips[i]++;
  return clips.map((s) => clamp(s, SEEDANCE_MIN, SEEDANCE_MAX));
}

/** מצב מתקדם: מנקה קלט ידני של קליפים לטווח החוקי. */
export function sanitizeClips(clips: { seconds: number }[]): number[] {
  return clips
    .map((c) => clamp(Math.round(c.seconds), SEEDANCE_MIN, SEEDANCE_MAX))
    .slice(0, Math.ceil(TOTAL_MAX / SEEDANCE_MIN));
}

/** כמה שוטים בכל קליפ — פרופורציונלי למשך, מינימום 1 לקליפ, סכום מדויק = frameCount. */
export function distributeShots(clipDurations: number[], frameCount: number): number[] {
  const n = clipDurations.length;
  if (n === 0) return [];
  const fc = Math.max(frameCount, n); // לפחות שוט אחד לכל קליפ
  const total = clipDurations.reduce((a, b) => a + b, 0);
  const raw = clipDurations.map((d) => (d / total) * fc);
  const counts = raw.map((x) => Math.max(1, Math.floor(x)));
  let assigned = counts.reduce((a, b) => a + b, 0);

  const fracOrder = raw
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac);

  let k = 0;
  while (assigned < fc) {
    counts[fracOrder[k % n].i]++;
    assigned++;
    k++;
  }
  while (assigned > fc) {
    const idx = counts.indexOf(Math.max(...counts));
    if (counts[idx] > 1) {
      counts[idx]--;
      assigned--;
    } else break;
  }
  return counts;
}

/** התקדמות שוטים דטרמיניסטית: establish → vary → resolve. baseline לפני עריכה/LLM. */
export function makeFrames(clipPlan: number[], frameCount: number): Frame[] {
  const mid: ShotType[] = ["MEDIUM", "CLOSE-UP", "ECU", "MEDIUM", "CLOSE-UP"];
  const perClip = distributeShots(clipPlan, frameCount);
  const total = perClip.reduce((a, b) => a + b, 0);

  const frames: Frame[] = [];
  let globalIdx = 0;

  perClip.forEach((shotsInClip, ci) => {
    const clipSec = clipPlan[ci];
    // פריסה שווה של שניות הקליפ בין השוטים שלו, עיגול ל-0.5ש'
    const per = Math.max(0.5, Math.round((clipSec / shotsInClip) * 2) / 2);
    for (let j = 0; j < shotsInClip; j++) {
      const isFirst = globalIdx === 0;
      const isLast = globalIdx === total - 1;
      const st: ShotType = isFirst
        ? "EXTREME WIDE"
        : isLast
          ? "WIDE"
          : mid[(globalIdx - 1) % mid.length];
      // השוט האחרון בקליפ סופג את שארית הזמן כדי שהסכום יישאר מדויק
      const used = per * (shotsInClip - 1);
      const dur = j === shotsInClip - 1 ? clamp(clipSec - used, 0.5, clipSec) : per;
      frames.push({
        id: nanoid(),
        shotType: st,
        lens: lensForShot(st),
        movement: isFirst ? "SLOW DOLLY IN" : isLast ? "SLOW DOLLY OUT" : "STATIC",
        durationSec: dur,
        beat: "",
        dialogue: "",
        clipIndex: ci,
      });
      globalIdx++;
    }
  });
  return frames;
}

/** טיימינג גלובלי מצטבר → "0:00-0:03". */
export function timingOf(frames: Frame[]): string[] {
  let t = 0;
  const fmt = (x: number) => `0:${String(Math.round(x)).padStart(2, "0")}`;
  return frames.map((f) => {
    const start = t;
    t += f.durationSec;
    return `${fmt(start)}-${fmt(t)}`;
  });
}

/** טיימינג מקומי בתוך קליפ (מתאפס בכל קליפ) → "0:00-0:03". §7.2 */
export function localTimingOf(frames: Frame[]): string[] {
  const fmt = (x: number) => `0:${String(Math.round(x)).padStart(2, "0")}`;
  const acc: Record<number, number> = {};
  return frames.map((f) => {
    const start = acc[f.clipIndex] ?? 0;
    const end = start + f.durationSec;
    acc[f.clipIndex] = end;
    return `${fmt(start)}-${fmt(end)}`;
  });
}

/** runtime כולל = סכום הקליפים (לא min(15,...) — §11 באג #3). */
export const runtimeOf = (clipPlan: number[]): number => clipPlan.reduce((a, b) => a + b, 0);
