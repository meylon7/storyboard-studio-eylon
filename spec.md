# spec.md — Storyboard By Studio Eylon

> מפרט מוצר + ארכיטקטורה. מסמך זה הוא **מקור האמת** לפיצ'רים, ל-data model, ולמנגנון
> חלוקת הזמן. כל סתירה בין קוד למסמך — המסמך מנצח, מתקנים את הקוד.

---

## 0. מה זה ומה המטרה

כלי חינוכי שמלמד תלמידים לבנות פרומפטים לשני שלבים רצופים של הפקת וידאו ב-AI:

1. **פרומפט לתמונת סטוריבורד** — לוח אחד (sheet) עם כל הפריימים, נשלח למחולל תמונות.
2. **פרומפטים לוידאו** — סדרת קליפים ל-**Seedance 2.0**, כל קליפ 3–15 שניות, שמתחברים ב-concat לסרטון אחד.

הערך החינוכי הוא בכך שהתלמיד **רואה את הפרומפט המורכב** ולומד מאיזה רכיבים הוא בנוי (archetype, פריסטים, חלוקת זמן, anti-leak), לא רק מקבל פלט קסום.

- **שפת ממשק:** עברית, RTL.
- **שפת הפרומפטים:** אנגלית (כולל ערכי הפריסטים ש"דולפים" לפרומפט).
- **קהל:** תלמידי הקורסים של m.eylon studio. רמה: מתחילים–בינוניים בפרומפטינג.

---

## 1. Stack (חובה — מותאם Lovable)

| שכבה | טכנולוגיה | הערה |
|---|---|---|
| Frontend | React 18 + Vite + TypeScript | ברירת המחדל של Lovable |
| עיצוב | Tailwind + shadcn/ui | RTL-first, theme כתום-דארק (ראה §9) |
| State | React state + Zustand (store יחיד) | אין Redux, אין context drilling |
| Backend | Supabase (Lovable Cloud) | Postgres + Edge Functions (Deno) |
| LLM | Lovable AI Gateway | דרך `LOVABLE_API_KEY` ב-edge function בלבד |
| תמונות | Lovable AI — Nano Banana 2 (`gemini-3.1-flash-image-preview`) | אופציונלי, ראה §6.3 |

**אסור בתכלית:** קריאת LLM ישירה מהדפדפן, מפתח API כלשהו בקוד הלקוח, מפתח ב-`.env`
שנחשף ל-Vite (`VITE_*`). כל קריאת LLM עוברת edge function.

---

## 2. זרימת מסכים (4 צעדים)

```
setup → beats → output
          ↑
   (concept picker — אופציונלי, לפני beats)
```

`StepBar` בראש: `1. הגדרות · 2. beats · 3. פרומפטים`.
ה-concept picker אינו צעד נפרד ב-StepBar — הוא חלק מ-setup (כרטיס תחתון).

### 2.1 setup — בחירת לוח + פריסטים
- בחירת **archetype** (8 סוגי לוח, §3).
- בחירת **פורמט** (4 aspect ratios).
- בחירת **שפת דיאלוג** (en/he/fr/es).
- **משך הסרטון** — שני מצבים (§5). זה החלק החדש והקריטי.
- 6 קבוצות **פריסטים** (lighting, camera, lens, color, mood, render).
- **כרטיס concept** (חדש): מסגרת סיפור חופשית + כפתור "✦ הצע לי 3 קונספטים" (§6.1).

### 2.2 beats — מילוי השוטים
שני מצבים, toggle בראש המסך:
- **ידני** (קיים): התלמיד ממלא כל שוט בעצמו.
- **אוטומטי** (חדש): המערכת מייצרת את כל ה-beats מתוך מסגרת הסיפור (§6.2),
  והתלמיד יכול לערוך כל שדה אחרי הייצור.

### 2.3 output — הפרומפטים
- פרומפט תמונת סטוריבורד (mono, LTR, כפתור העתק).
- Negative prompt.
- פרומפטי Seedance — **אחד לכל קליפ** (לא "5 שוטים לקבוצה"), עם טיימינג מדויק.
- פתק workflow + סיכום runtime/resolution.
- אופציונלי: כפתור "צור תמונת סטוריבורד" שמרנדר בפועל (§6.3).

---

## 3. ARCHETYPES (8 סוגי לוח)

נשמרים כמו שהם מהגרסה הקיימת (`src/data/presets.ts`). כל archetype:

```ts
type Archetype = {
  id: string;
  label: string;        // אנגלית, שם הלוח
  ex: string;           // "דוגמה 3" — קישור לדוגמאות ההדרכה
  desc: string;         // עברית, תיאור קצר למשתמש
  fmt: AspectRatio;     // פורמט מומלץ
  frames: number;       // מס' פריימים מומלץ
  suggest: PresetState; // פריסטים מומלצים (נטענים בבחירה)
  layout: string;       // אנגלית — התבנית המבנית שנכנסת לפרומפט התמונה
};
```

8 הסוגים: `pro_board`, `ugc_vertical`, `vlog_grid`, `tutorial_steps`, `concept_art`,
`real_estate`, `character_sheet`, `mood_grid`. **לא לשנות** את ה-`layout` strings —
הם מכוונים בקפידה למחולל תמונות.

---

## 4. מודל הנתונים (Data Model)

### 4.1 State (client, Zustand)

```ts
type AspectRatio = "9:16" | "16:9" | "2.39:1" | "1:1";
type DiaLang = "en" | "he" | "fr" | "es";
type ShotType = "EXTREME WIDE" | "WIDE" | "MEDIUM" | "CLOSE-UP" | "ECU" | "POV" | "OVER-THE-SHOULDER";
type Movement = "STATIC" | "SLOW DOLLY IN" | "SLOW DOLLY OUT" | "PUSH-IN" | "TRACK ALONGSIDE"
              | "PAN LEFT" | "PAN RIGHT" | "CRANE DOWN" | "TILT UP" | "HANDHELD" | "MATCH CUT";

type PresetState = {
  lighting: string; camera: string; lens: string;
  color: string; mood: string; render: string;
};

type Frame = {
  id: string;          // nanoid — מפתח יציב ל-React, לא index! (ראה §11 באג #1)
  shotType: ShotType;
  lens: string;        // "50mm"
  movement: Movement;
  durationSec: number; // משך השוט בשניות — חדש. בסיס לחלוקת הקליפים
  beat: string;        // תיאור הפעולה (en מומלץ, he מותר)
  dialogue: string;    // אופציונלי
  clipIndex: number;   // לאיזה קליפ Seedance השוט שייך — מחושב, §5.3
};

type DurationConfig =
  | { mode: "simple"; totalSec: number }                    // התלמיד נותן סך-הכל
  | { mode: "advanced"; clips: { seconds: number }[] };     // התלמיד נותן קליפ-קליפ

type AppState = {
  step: "setup" | "beats" | "output";
  archId: string | null;
  format: AspectRatio;
  diaLang: DiaLang;
  title: string;
  storyFrame: string;          // "מסגרת הסיפור" — קלט חופשי לקונספט/אוטו
  character: string;
  useChar: boolean;
  presets: PresetState;
  duration: DurationConfig;    // חדש
  frames: Frame[];
  beatsMode: "manual" | "auto";// חדש
  concepts: Concept[];         // 3 הצעות מה-LLM, §6.1
  result: BuildResult | null;
  loading: { concepts: boolean; autoBeats: boolean; image: boolean };
};
```

### 4.2 Persistence (Supabase, אופציונלי אבל מומלץ)

טבלה אחת `projects` כדי שתלמיד יוכל לשמור/לטעון. RLS לפי `auth.uid()`.
אם אין auth — שמירה ל-`localStorage` תחת מפתח `sbe:lastProject`. **אל** תשמור
תוצרי LLM רגישים; רק קלט המשתמש + הפלט הטקסטואלי.

---

## 5. מנגנון חלוקת הזמן ← הליבה ההנדסית

> **למה זה קריטי:** Seedance מייצר **קליפ אחד מ-prompt אחד**, באורך 3–15 שניות.
> סרטון ארוך מ-15ש' = כמה קליפים נפרדים שמחברים ב-concat. החלוקה חייבת להיות
> לפי **תקציב זמן**, לא לפי ספירת שוטים קבועה. (הגרסה הישנה חילקה "5 שוטים לקבוצה"
> וחסמה ל-15ש' סך-הכל — באג, ראה §11.)

### 5.1 קבועים

```ts
const SEEDANCE_MIN = 3;   // שניות לקליפ
const SEEDANCE_MAX = 15;  // שניות לקליפ
const TOTAL_MAX = 90;     // תקרת סרטון סבירה לכלי חינוכי (6 קליפים)
```

### 5.2 מצב פשוט → קליפים

קלט: `totalSec` (3–90). פלט: מערך משכי קליפים, כל אחד ב-[3,15].

```ts
function planClips(totalSec: number): number[] {
  const total = clamp(totalSec, SEEDANCE_MIN, TOTAL_MAX);
  const numClips = Math.ceil(total / SEEDANCE_MAX);     // מינימום קליפים
  const base = Math.floor(total / numClips);
  let remainder = total - base * numClips;
  const clips = Array.from({ length: numClips }, () => base);
  for (let i = 0; i < clips.length && remainder > 0; i++, remainder--) clips[i]++;
  // כל קליפ מובטח ב-[3,15] כי base ≤ 15 ו-base ≥ 3 כש-total ≥ numClips*3
  return clips.map((s) => clamp(s, SEEDANCE_MIN, SEEDANCE_MAX));
}
// 8  → [8]            10 → [10]         15 → [15]
// 20 → [10,10]        30 → [15,15]      45 → [15,15,15]
// 22 → [11,11]        7  → [7]
```

### 5.3 קליפים → שוטים (חלוקת ה-beats)

לכל קליפ מקצים שוטים לפי תקציב הזמן שלו. שוט לא חוצה גבול קליפ.

```ts
// כמה שוטים בכל קליפ: מחלקים את frameCount פרופורציונית למשך הקליפ,
// מבטיחים לפחות שוט אחד לקליפ.
function distributeShots(clipDurations: number[], frameCount: number): number[] {
  const total = clipDurations.reduce((a, b) => a + b, 0);
  const raw = clipDurations.map((d) => (d / total) * frameCount);
  const counts = raw.map((x) => Math.max(1, Math.floor(x)));
  let assigned = counts.reduce((a, b) => a + b, 0);
  // מחלקים את השארית לקליפים עם השארית הגדולה ביותר
  const fracOrder = raw
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac);
  let k = 0;
  while (assigned < frameCount) { counts[fracOrder[k % counts.length].i]++; assigned++; k++; }
  while (assigned > frameCount) { /* הסר מקליפ עם הכי הרבה שוטים, כל עוד >1 */
    const idx = counts.indexOf(Math.max(...counts));
    if (counts[idx] > 1) { counts[idx]--; assigned--; } else break;
  }
  return counts;
}
```

ובתוך כל קליפ, פורסים את שניות הקליפ בין השוטים שלו (חלוקה שווה, עיגול ל-0.5ש').
התוצאה: לכל `Frame` יש `clipIndex` ו-`durationSec`, וטיימינג מצטבר גלובלי `0:00-0:03`.

### 5.4 התקדמות שוטים דטרמיניסטית (כמו בגרסה הישנה, משופר)

הפריים הראשון `EXTREME WIDE` (establishing), האחרון `WIDE` (resolve), והאמצע
מתחלף `MEDIUM/CLOSE-UP/ECU`. עדשה נגזרת מסוג השוט (`lensForShot`). זה ה-baseline
שהתלמיד מקבל לפני עריכה (ידני) או לפני שה-LLM כותב מעליו (אוטומטי).

---

## 6. פיצ'רי ה-LLM (דרך Lovable AI Gateway)

> **ארכיטקטורה:** edge function אחד `generate` עם פרמטר `task`. כל הקריאות
> ל-`https://ai.gateway.lovable.dev/v1/chat/completions` עם `Authorization: Bearer ${LOVABLE_API_KEY}`.
> מודל ברירת מחדל לטקסט: `gemini-3-flash-preview` (מהיר וזול). אפשר לשדרג ל-`gemini-3.5-flash`.

### 6.1 task = "concepts" — "הצע לי 3 קונספטים"

קלט: `storyFrame`, `format`, `archLabel`, `diaLang`.
פלט (JSON בלבד, ללא markdown):

```json
{ "concepts": [
  { "title": "...", "logline": "...", "suggestedArch": "ugc_vertical",
    "suggestedPresets": { "lighting": "studio", "mood": "energetic", ... },
    "vibe": "משפט עברית קצר שמסביר את הכיוון" }
]}
```

ה-system prompt חייב לדרוש: **בדיוק 3** קונספטים, JSON תקין, `suggestedArch` מתוך
8 ה-IDs בלבד, ערכי פריסטים מתוך הרשימות החוקיות בלבד. ולידציה בצד השרת (zod-style):
אם ה-id לא חוקי — fallback לערך ברירת מחדל, לא לקרוס.

UI: 3 כרטיסים נבחרים. בחירה ממלאת `archId`, `presets`, ומעבירה ל-setup ממולא.

### 6.2 task = "autoBeats" — מצב beats אוטומטי

קלט: `storyFrame` או `title`, `frameCount`, `clipPlan` (מ-§5.2), `archLabel`,
`presets`, `diaLang`, `useChar`/`character`.
פלט (JSON):

```json
{ "frames": [
  { "shotType": "EXTREME WIDE", "movement": "SLOW DOLLY IN",
    "beat": "Wide establishing of ...", "dialogue": "" }
]}
```

- מספר ה-frames **חייב** להיות בדיוק `frameCount`. אם ה-LLM מחזיר אחר — חתוך/רפד
  בצד השרת מ-`makeFrames`.
- `beat`/`dialogue` ב-`diaLang` (ברירת מחדל en ל-lip-sync).
- ה-`durationSec`, `lens`, `clipIndex` **לא** מגיעים מה-LLM — מחושבים אצלנו (§5).
  ה-LLM אחראי רק לתוכן הדרמטי (shotType, movement, beat, dialogue).
- אחרי הייצור: כל שדה ניתן לעריכה בדיוק כמו במצב ידני. אותו UI, אותם רכיבים.

### 6.3 task = "image" — רינדור תמונת הסטוריבורד (אופציונלי, מומלץ)

קלט: `storyboard_image_prompt` (מ-§7). מודל: `gemini-3.1-flash-image-preview` (Nano Banana 2).
מחזיר base64/URL → מציגים תחת הפרומפט, כפתור הורדה. זה הופך את הכלי מ"מחולל
פרומפטים" ל"מחולל סטוריבורד" — קפיצת ערך חינוכית: התלמיד רואה מיד אם הפרומפט עובד.

> **שים לב לזמן/עלות:** רינדור תמונה יקר יותר מטקסט. שים אותו מאחורי כפתור מפורש,
> לא אוטומטי. הצג loading state והודעת 402 ידידותית אם נגמרה היתרה (ראה §8).

---

## 7. הרכבת הפרומפטים (Prompt Assembly)

נשמר דטרמיניסטי (לא LLM) — זו הליבה החינוכית. שלוש פונקציות טהורות ב-`src/lib/compose.ts`:

### 7.1 `composeBoardPrompt` — פרומפט תמונת הסטוריבורד
מבנה: `arch.layout` + `Aspect ratio ${format}` + `presetClause` + עדשה + project title +
משפט עקביות-דמות + `Numbered storyboard sheet, exactly N panels` + רשימת הפאנלים.

### 7.2 `composeSegments` — פרומפטי Seedance (**שונה מהגרסה הישנה**)
לולאה לפי `clipPlan` (לא `i += 5`!). לכל קליפ:
- `antiLeakLine(format)` — מורה לרנדר full-bleed footage, לא את ה-sheet.
- `charRef` אם `useChar`.
- `presetLine` — `Aspect ${format} · ${presetClause} · 1080p`.
- השוטים של אותו קליפ בלבד, עם הטיימינג המקומי שלהם (`0:00-0:03` בתוך הקליפ).
- שורת חיבור: `Continue seamlessly from previous clip` (לקליפ 2+).

```ts
return clipPlan.map((clipSec, ci) => ({
  index: ci,
  durationSec: clipSec,
  covers: `shots ${firstShot}-${lastShot}`,
  prompt: `${anti}${charRef}\n${presetLine}\n\nClip ${ci + 1}/${clipPlan.length} · ${clipSec}s\n\n${shots}\n\n...`,
}));
```

### 7.3 `NEGATIVE` — קבוע
`storyboard borders, grid lines, panel numbers, caption text, split frames, watermark,
text overlay, distorted anatomy, extra limbs, low quality, blurry`.

---

## 8. טיפול בשגיאות + מצבי קצה

| מצב | טיפול |
|---|---|
| LLM מחזיר JSON לא תקין | parse עם try/catch, strip ` ```json `, ולידציית schema; fallback דטרמיניסטי |
| 402 (נגמרה יתרת AI) | toast עברית: "נגמרה יתרת ה-AI להיום. אפשר להמשיך במצב ידני." + fallback למצב ידני |
| 429 (rate limit) | retry פעם אחת עם backoff; אחרת toast |
| `totalSec < 3` | חסימת המעבר ל-beats + הודעה "מינימום 3 שניות" |
| `frameCount` חורג | חסום ל-[1, 12] ב-UI |
| LLM מחזיר arch/preset id לא חוקי | מפה לברירת מחדל, אל תקרוס |
| edge function timeout | תצוגת שגיאה + כפתור "נסה שוב" |

---

## 9. עיצוב (Forge theme)

theme כתום-דארק חם (תואם זהות m.eylon studio). שמור את ה-tokens מ-`T` הקיים:
`bg`, `surface`, `accent: oklch(72% 0.19 55)`, וכו'. ב-Tailwind — הגדר אותם
כ-CSS variables ב-`index.css` ומפה ב-`tailwind.config`. RTL מלא: `dir="rtl"` על
ה-root, `text-align: start`, פרומפטים (mono) ב-`dir="ltr"`. פונט Heebo.

עקרונות: כרטיסים עם פינות 20px, כפתור ראשי pill עם glow כתום, chips לבחירה,
tooltips על פריסטים (ה-`he` field) בריחוף. אנימציות כניסה עדינות (respekt
`prefers-reduced-motion`).

---

## 10. מבנה תיקיות

```
src/
  data/presets.ts          # PRESETS, ARCHETYPES, DIA_LANGS, SHOT/MOVEMENT/LENS vocab
  lib/
    duration.ts            # planClips, distributeShots, makeFrames  (§5)
    compose.ts             # composeBoardPrompt, composeSegments, NEGATIVE  (§7)
    validate.ts            # ולידציית פלט LLM
  store/useStore.ts        # Zustand
  components/
    StepBar.tsx
    setup/  (ArchetypeGrid, FormatChips, DurationPicker, PresetGroup, ConceptCard)
    beats/  (BeatsModeToggle, FrameCard, StoryFrameInput)
    output/ (CopyBlock, SegmentList, BoardImage)
  pages/Index.tsx
supabase/functions/generate/index.ts   # edge function יחיד, task router
claude.md
spec.md
README.md
```

---

## 11. באגים בגרסה הקיימת — לתקן בבנייה החדשה

1. **`key={i}` על frames** (`frames.map((f, i) => ...key: i)`) — index כ-key גורם
   לבאגים ברינדור בעריכה/מחיקה. השתמש ב-`frame.id` (nanoid).
2. **חלוקה קשיחה ל-5** (`composeSegments`, `i += 5`) — החלף בחלוקה לפי `clipPlan`.
3. **`runtime: Math.min(15, count*2.5)`** — חוסם ל-15ש' סך-הכל, סותר ריבוי קליפים.
   החלף ב-`sum(clipPlan)`.
4. **`secs = 2.5` קבוע** — משך שוט צריך לנבוע מתקציב הקליפ, לא קבוע.
5. **clipboard fallback** — הקוד משתמש ב-`document.execCommand("copy")` שמתיישן;
   העדף `navigator.clipboard.writeText` עם fallback, לא הפוך.

---

## 12. הגדרת "גמור" (Acceptance)

- [ ] שני מצבי beats עובדים; אוטומטי ניתן לעריכה מלאה אחרי ייצור.
- [ ] משך פשוט ומתקדם → `planClips` נכון, כל קליפ ב-[3,15].
- [ ] מספר פרומפטי Seedance = מספר הקליפים; טיימינג רציף ומדויק.
- [ ] "הצע 3 קונספטים" מחזיר 3 תקפים; בחירה ממלאת setup.
- [ ] שום מפתח LLM בצד הלקוח (בדיקה: grep `LOVABLE_API_KEY` ב-`src/` = ריק).
- [ ] 402/JSON-לא-תקין → fallback למצב ידני, לא קריסה.
- [ ] RTL נקי; פרומפטים LTR; העתקה עובדת.
- [ ] (אם מיושם) רינדור תמונה מאחורי כפתור מפורש עם loading + טיפול 402.
