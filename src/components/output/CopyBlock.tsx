// src/components/output/CopyBlock.tsx — תצוגת פרומפט + העתקה.
// navigator.clipboard קודם, fallback ל-execCommand (§11 באג #5).

import { useState } from "react";

export default function CopyBlock({
  title,
  text,
  mono = true,
}: {
  title: string;
  text: string;
  mono?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const done = () => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    };
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return done();
      }
    } catch {
      /* fall through */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch {
      /* ignore */
    }
    done();
  }

  return (
    <div className="mb-5 last:mb-0">
      <div className="mb-1.5 flex items-center justify-between">
        <strong className="text-base">{title}</strong>
        <button
          type="button"
          onClick={copy}
          className={
            "rounded-full border px-3.5 py-1 text-[0.8rem] font-semibold " +
            (copied ? "border-accent bg-[var(--accent-faint)] text-accent" : "border-border bg-surface text-textMuted")
          }
        >
          {copied ? "✓ הועתק" : "העתק"}
        </button>
      </div>
      <div className={mono ? "mono-block" : "rounded-xl border border-borderSoft bg-bg2 p-4 text-[0.9rem] leading-relaxed text-text"}>
        {text}
      </div>
    </div>
  );
}
