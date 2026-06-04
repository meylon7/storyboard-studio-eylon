import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// פיתוח מקומי: אם מגדירים VITE_GENERATE_URL מלא — הלקוח פונה ישירות לשם.
// אחרת, פרוקסי של /api/generate ל-edge function מקומי (supabase functions serve).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
