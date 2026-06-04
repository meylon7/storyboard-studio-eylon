# Storyboard By Studio Eylon

כלי חינוכי בעברית (RTL) שמלמד תלמידים להרכיב פרומפטים לשני שלבי הפקת וידאו ב-AI:
**(1)** פרומפט לתמונת סטוריבורד, ו-**(2)** פרומפטים לקליפי וידאו ב-**Seedance 2.0**.

נבנה ע"י **m.eylon studio**.

## מה מיוחד כאן

- **שני מצבי beats:** ידני (התלמיד ממלא כל שוט) ואוטומטי (LLM מייצר, התלמיד עורך כל שדה).
- **חלוקת זמן נכונה ל-Seedance:** קליפ = 3–15 שניות. סרטון ארוך מתחלק לכמה קליפים
  שמתחברים ב-concat, והשוטים מתפזרים לפי תקציב הזמן — לא לפי ספירה קבועה (`planClips`/`distributeShots`).
- **הרכבת פרומפט שקופה:** הפרומפט הסופי מורכב דטרמיניסטית (`compose.ts`, לא LLM), כדי
  שהתלמיד יראה וילמד מאילו רכיבים הוא בנוי. ה-LLM כותב רק *תוכן* (קונספטים, beats).
- **אפס מפתחות בלקוח:** כל קריאת LLM עוברת Supabase Edge Function דרך Lovable AI Gateway.

## Stack

React 18 + Vite + TypeScript · Tailwind (Forge theme, RTL) · Zustand · Supabase Edge Functions (Deno) · Lovable AI Gateway.

## הרצה מקומית

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # tsc -b && vite build  → dist/
```

ברירת מחדל הלקוח פונה ל-`/functions/v1/generate`. אפשר לכוון לכתובת אחרת עם משתנה סביבה
(URL ציבורי, לא סוד):

```bash
# .env.local
VITE_GENERATE_URL=https://<project-ref>.supabase.co/functions/v1/generate
```

## ה-Edge Function

`supabase/functions/generate/index.ts` — הראוטר היחיד (tasks: `concepts` / `autoBeats` / `image`).
זה **המקום היחיד** שבו המפתח חי. הוא משתמש ב-`LOVABLE_API_KEY` שזמין אוטומטית ב-Edge
Functions של Lovable Cloud (אין לייצר/להזין מפתח ידנית).

הרצה/פריסה מקומית עם Supabase CLI:

```bash
supabase functions serve generate     # פיתוח
supabase functions deploy generate     # פריסה
```

## מבנה הפרויקט

```
src/
  data/presets.ts        # IP: 8 archetypes, 6 קבוצות פריסטים, vocabulary
  lib/
    duration.ts          # planClips, distributeShots, makeFrames, timing (§5)
    compose.ts           # composeBoardPrompt, composeSegments, NEGATIVE (§7)
    validate.ts          # ולידציית פלט LLM
    api.ts               # גשר הלקוח → edge function (בלי סודות)
  store/useStore.ts      # Zustand — store יחיד
  components/{setup,beats,output,ui}/
  pages/Index.tsx
supabase/functions/generate/index.ts
spec.md · claude.md      # מקור האמת למפרט ולשיטת העבודה
```

## מסמכי מקור

| קובץ | תפקיד |
|---|---|
| `spec.md` | מפרט מלא — פיצ'רים, data model, מנגנון חלוקת הזמן, prompt assembly. מקור האמת. |
| `claude.md` | מדריך לסוכן הבונה — כללי עבודה, גבולות, סדר בנייה. |

## העלאה ל-Lovable

1. ב-Lovable: New Project → Connect GitHub → בחר את הריפו.
2. אשר הפעלת **Lovable Cloud** (backend) ו-**Lovable AI** — זה מספק את `LOVABLE_API_KEY`
   ל-edge functions אוטומטית.
3. ודא שהמודלים ב-`supabase/functions/generate/index.ts` קיימים ברשימת
   [המודלים הנתמכים](https://docs.lovable.dev/integrations/ai) (היא מתעדכנת).
