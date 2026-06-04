/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL ציבורי של ה-edge function (לא סוד). למשל https://<ref>.supabase.co/functions/v1/generate */
  readonly VITE_GENERATE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
