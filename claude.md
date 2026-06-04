# claude.md — מדריך בנייה ל-Storyboard By Studio Eylon

> מסמך זה מנחה את הסוכן (Lovable / Claude Code) שבונה ומתחזק את הפרויקט.
> ה-**מה** נמצא ב-`spec.md`. כאן ה-**איך**: כללי עבודה, גבולות, וסדר בנייה.
> בכל סתירה — `spec.md` מנצח לגבי פיצ'רים; מסמך זה מנצח לגבי שיטת העבודה.

---

## מה אנחנו בונים (במשפט)

כלי חינוכי בעברית (RTL) שמלמד תלמידים להרכיב פרומפטים ל**תמונת סטוריבורד** ול**קליפי
וידאו ב-Seedance 2.0** — עם מצב beats ידני ומצב אוטומטי מבוסס-LLM, וחלוקת זמן נכונה
למגבלת 3–15 שניות לקליפ של Seedance.

---

## עקרונות-על (לא להתפשר)

1. **ממשק עברית, פרומפטים אנגלית.** כל טקסט UI בעברית RTL. כל מה שנכנס לפרומפט הסופי
   באנגלית, כולל ערכי הפריסטים.
2. **אפס סודות בלקוח.** כל קריאת LLM עוברת edge function. אם אתה מוצא את עצמך כותב
   `fetch("https://ai.gateway...")` בקובץ תחת `src/` — עצור, זה באג. הקריאה הזו שייכת
   ל-`supabase/functions/generate/`.
3. **הרכבת הפרומפטים דטרמיניסטית.** `composeBoardPrompt`/`composeSegments` הן פונקציות
   טהורות, **לא** LLM. הערך החינוכי הוא שהתלמיד רואה איך הפרומפט מורכב. ה-LLM כותב רק
   *תוכן* (קונספטים, beats), לא מרכיב את הפרומפט הסופי.
4. **חלוקת הזמן היא הליבה ההנדסית.** אל תעתיק את החלוקה הישנה ("5 שוטים לקבוצה"). יישם
   את `planClips`/`distributeShots` מ-`spec.md §5`. כל קליפ חייב להיות ב-[3,15] שניות.
5. **עריכה מלאה אחרי אוטומציה.** פלט ה-LLM הוא נקודת התחלה, לא סוף. אחרי ייצור אוטומטי
   של beats, התלמיד עורך כל שדה — אותם רכיבי UI כמו במצב הידני, בלי מסך נפרד.

---

## Stack וגבולות סביבה (Lovable)

- React + Vite + TS + Tailwind + shadcn/ui. State ב-Zustand (store יחיד).
- Backend: Lovable Cloud (Supabase). LLM: Lovable AI Gateway דרך `LOVABLE_API_KEY`
  שזמין אוטומטית ב-Edge Functions — **אל** תייצר/תבקש מפתח, ואל תזין מפתח ידנית.
- מודל טקסט ברירת מחדל: `gemini-3-flash-preview`. תמונה (אם מיישמים §6.3):
  `gemini-3.1-flash-image-preview` (Nano Banana 2).
- Edge functions רצים ב-Deno. ה-gateway תואם-OpenAI: `POST {base}/v1/chat/completions`,
  `Authorization: Bearer ${LOVABLE_API_KEY}`, body `{ model, messages, ... }`.
- טפל ב-402 (נגמרה יתרה) וב-429 (rate limit) — ראה `spec.md §8`. אף פעם לא לקרוס;
  תמיד יש fallback למצב ידני.

---

## סדר בנייה מומלץ (לא הכל בבת אחת)

בנה בשכבות, כל שכבה ניתנת לבדיקה לבדה:

1. **Data + theme.** העבר את `presets.ts` כמו שהוא (ARCHETYPES, PRESETS, vocab).
   הגדר את ה-Forge theme ב-`index.css` + `tailwind.config`. RTL על ה-root.
2. **Skeleton + state.** Zustand store (`spec.md §4.1`), StepBar, ניווט בין 3 הצעדים.
3. **setup ידני.** ArchetypeGrid, FormatChips, PresetGroup (עם tooltips), DurationPicker
   (שני מצבים). עדיין בלי LLM.
4. **חלוקת זמן.** `duration.ts` עם `planClips`, `distributeShots`, `makeFrames`. כתוב
   בדיקות-שפיות לדוגמאות מ-§5.2 (20→[10,10], 30→[15,15], 7→[7]).
5. **beats ידני + output.** `compose.ts` (פונקציות טהורות), FrameCard, CopyBlock,
   SegmentList. עכשיו הזרימה המלאה עובדת **בלי שום LLM**. זה ה-MVP.
6. **Edge function.** `generate` עם task router (`concepts`/`autoBeats`/`image`).
   ולידציית פלט ב-`validate.ts`.
7. **concept picker + beats אוטומטי.** חבר את ה-UI ל-edge function. loading states,
   טיפול שגיאות, fallback.
8. **(אופציונלי) רינדור תמונה.** מאחורי כפתור מפורש.

> אל תתחיל מ-LLM. MVP דטרמיניסטי (צעד 5) חייב לעבוד תחילה — הוא גם מה שירוץ כש-AI לא זמין.

---

## באגים מהגרסה הישנה — אל תשכפל

ראה `spec.md §11`. בקצרה: `key={frame.id}` ולא index; חלוקה לפי `clipPlan` ולא `i+=5`;
`runtime = sum(clipPlan)` ולא `min(15, ...)`; `navigator.clipboard` קודם.

---

## קונבנציות קוד

- TypeScript קפדני. אין `any` ללא הצדקה; טפסים עם טיפוסים מ-`spec.md §4`.
- פונקציות טהורות ב-`lib/` — בלי תלות ב-React, ניתנות לבדיקה.
- רכיבים קטנים וממוקדים; אין רכיב מעל ~150 שורות.
- מחרוזות עברית של ה-UI — ריכוז ב-קובץ/אובייקט אחד אם אפשר (קל לתחזוקה).
- מחרוזות אנגלית של פרומפטים — ב-`compose.ts`/`presets.ts` בלבד.
- הערות בעברית מותרות; שמות משתנים/פונקציות באנגלית.

---

## מה לא לעשות

- לא להמציא ערכי פריסט/archetype חדשים בלי בקשה — הרשימות ב-`presets.ts` הן ה-IP.
- לא להוסיף תלות כבדה (אנימציות, UI kit נוסף) מעבר ל-shadcn/Tailwind בלי צורך אמיתי.
- לא לחשוף את ה-`storyFrame`/דיאלוג ל-URL params או ל-analytics צד-שלישי.
- לא לשנות את ה-`layout` strings של ה-archetypes — הם מכוונים למחולל התמונות.
- לא להפוך את רינדור התמונה לאוטומטי (עלות/זמן) — תמיד מאחורי כפתור.

---

## בדיקה לפני "גמור"

עבור על רשימת ה-Acceptance ב-`spec.md §12`. במיוחד:
`grep -r "LOVABLE_API_KEY\|ai.gateway" src/` צריך להחזיר ריק.
