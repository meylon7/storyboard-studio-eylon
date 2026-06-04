// src/components/output/BoardImage.tsx — רינדור תמונת הסטוריבורד (§6.3).
// תמיד מאחורי כפתור מפורש (עלות/זמן). loading + טיפול 402.

import { useStore } from "../../store/useStore";
import { generateImage, AIError } from "../../lib/api";

export default function BoardImage({ boardPrompt }: { boardPrompt: string }) {
  const imageUrl = useStore((s) => s.imageUrl);
  const loading = useStore((s) => s.loading.image);
  const setImage = useStore((s) => s.setImage);
  const setLoading = useStore((s) => s.setLoading);
  const setError = useStore((s) => s.setError);

  async function onRender() {
    setError("");
    setLoading("image", true);
    try {
      const raw = (await generateImage({ storyboard_image_prompt: boardPrompt })) as {
        image?: string;
        url?: string;
      };
      const url = raw.image || raw.url;
      if (!url) throw new AIError("no image in response", 500);
      setImage(url);
    } catch (e) {
      const err = e as AIError;
      if (err.status === 402) setError("נגמרה יתרת ה-AI להיום. הפרומפט מוכן להעתקה למחולל תמונות אחר.");
      else setError("שגיאה ברינדור התמונה. אפשר להעתיק את הפרומפט ידנית. (" + err.message + ")");
    } finally {
      setLoading("image", false);
    }
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={onRender} disabled={loading} className="forge-btn">
          {loading ? "מרנדר תמונה…" : "🖼 צור תמונת סטוריבורד"}
        </button>
        {imageUrl && (
          <a href={imageUrl} download="storyboard.png" className="forge-ghost">
            ⬇ הורד
          </a>
        )}
      </div>
      {imageUrl && (
        <img
          src={imageUrl}
          alt="storyboard"
          className="w-full rounded-xl border border-borderSoft"
        />
      )}
    </div>
  );
}
