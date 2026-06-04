// supabase/functions/generate/index.ts
// edge function יחיד (Deno) — task router. *המקום היחיד* שבו LOVABLE_API_KEY חי.
// כל קריאת LLM עוברת כאן (§1, §2, §6). הלקוח לעולם לא רואה מפתח.
//
// task: "concepts" | "autoBeats" | "image"
// פלט מאומת בצד השרת — id לא חוקי ממופה לברירת מחדל, לא מקריס (§6.1, §8).

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const TEXT_MODEL = "gemini-3-flash-preview";
const IMAGE_MODEL = "gemini-3.1-flash-image-preview"; // Nano Banana 2

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

/* ---- valid id sets (מקבילים ל-src/data/presets.ts) ---- */
const ARCH_IDS = [
  "pro_board", "ugc_vertical", "vlog_grid", "tutorial_steps",
  "concept_art", "real_estate", "character_sheet", "mood_grid",
];
const PRESET_IDS: Record<string, string[]> = {
  lighting: ["golden", "noir", "neon", "softwindow", "studio", "overcast", "volumetric", "rim", "bluehour", "candlelit", "highkey", "lowkey", "practical", "hardflash"],
  camera: ["anamorphic", "handheld", "drone", "dolly", "static", "crane", "fpv", "steadicam", "gimbal", "orbital", "whippan", "dutch", "topdown", "zoom"],
  lens: ["14", "24", "35", "50", "85", "100", "135", "anamorphic-lens", "fisheye"],
  color: ["tealorange", "desat", "warmfilm", "bw", "pastel", "vibrant", "earthy", "bleach", "goldengrade", "coolblue", "sepia", "neongrade"],
  mood: ["poetic", "mysterious", "epic", "energetic", "calm", "dramatic", "nostalgic", "tense", "romantic", "whimsical", "uplifting", "eerie"],
  render: ["cinematic", "ugc", "concept", "3d", "anime", "vintage", "documentary", "product", "claymation", "watercolor", "hyperreal"],
};
const SHOT_TYPES = ["EXTREME WIDE", "WIDE", "MEDIUM", "CLOSE-UP", "ECU", "POV", "OVER-THE-SHOULDER"];
const MOVEMENTS = ["STATIC", "SLOW DOLLY IN", "SLOW DOLLY OUT", "PUSH-IN", "TRACK ALONGSIDE", "PAN LEFT", "PAN RIGHT", "CRANE DOWN", "TILT UP", "HANDHELD", "MATCH CUT"];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });

function stripJSON(raw: string): unknown {
  const c = raw.replace(/```json|```/g, "").trim();
  const s = c.indexOf("{");
  const e = c.lastIndexOf("}");
  if (s === -1 || e === -1) throw new Error("no JSON in model output");
  return JSON.parse(c.slice(s, e + 1));
}

async function callGateway(body: Record<string, unknown>) {
  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return { status: 500, data: { error: "Server missing LOVABLE_API_KEY" } };

  let res: Response;
  try {
    res = await fetch(GATEWAY, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(body),
    });
  } catch (e) {
    return { status: 502, data: { error: "gateway unreachable: " + String(e) } };
  }
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

/* ---- system prompts ---- */
function conceptsSystem(archLabel: string, format: string, diaLang: string): string {
  return `You are a senior commercial film director. A student gives a rough story frame aimed at a "${archLabel}" board. Propose EXACTLY 3 DISTINCT video concepts (genuinely different directions — e.g. one emotional, one high-energy, one atmospheric). Target aspect ratio: ${format}. Dialogue language: ${diaLang}.

Return ONLY valid JSON, no markdown:
{"concepts":[{"title":"punchy name (Hebrew)","logline":"one sentence (Hebrew)","suggestedArch":"ONE of: ${ARCH_IDS.join("|")}","suggestedPresets":{"lighting":"id","camera":"id","lens":"id","color":"id","mood":"id","render":"id"},"vibe":"short Hebrew phrase"}]}
Rules: exactly 3 concepts. suggestedArch MUST be one of the listed ids. Each preset id MUST come from these lists:
lighting: ${PRESET_IDS.lighting.join("|")}
camera: ${PRESET_IDS.camera.join("|")}
lens: ${PRESET_IDS.lens.join("|")}
color: ${PRESET_IDS.color.join("|")}
mood: ${PRESET_IDS.mood.join("|")}
render: ${PRESET_IDS.render.join("|")}`;
}

function autoBeatsSystem(p: Record<string, unknown>): string {
  const lang = p.diaLang === "en" ? "English" : p.diaLang === "he" ? "Hebrew" : p.diaLang === "fr" ? "French" : "Spanish";
  const charLine = p.useChar && (p.character as string)?.trim()
    ? `A consistent character appears in every shot: "${(p.character as string).trim()}".`
    : "Keep the subject consistent across shots.";
  return `You are an elite storyboard director. Break the story into EXACTLY ${p.frameCount} shots for a "${p.archLabel}" board, distributed across ${(p.clipPlan as number[])?.length} video clips. ${charLine}

Return ONLY valid JSON, no markdown:
{"frames":[{"shotType":"ONE of: ${SHOT_TYPES.join("|")}","movement":"ONE of: ${MOVEMENTS.join("|")}","beat":"one vivid action sentence","dialogue":"short spoken line in ${lang}, or empty"}]}
Rules: EXACTLY ${p.frameCount} frames. shotType & movement MUST be from the lists. Write beat in ${lang === "Hebrew" ? "Hebrew" : "English"}. Do NOT include timing, lens, or duration — those are computed elsewhere. First shot establishes; last resolves.`;
}

/* ---- handlers ---- */
async function handleConcepts(payload: Record<string, unknown>) {
  const { status, data } = await callGateway({
    model: TEXT_MODEL,
    messages: [
      { role: "system", content: conceptsSystem(String(payload.archLabel), String(payload.format), String(payload.diaLang)) },
      { role: "user", content: `Story frame:\n"""${String(payload.storyFrame || "").slice(0, 2000)}"""` },
    ],
    temperature: 0.9,
  });
  if (status !== 200) return json({ error: data?.error?.message || `upstream ${status}` }, status);

  const text = data?.choices?.[0]?.message?.content ?? "";
  let parsed: { concepts?: unknown[] };
  try {
    parsed = stripJSON(text) as { concepts?: unknown[] };
  } catch (e) {
    return json({ error: "invalid JSON from model: " + String(e) }, 502);
  }

  const concepts = (Array.isArray(parsed.concepts) ? parsed.concepts : []).slice(0, 3).map((c) => {
    const o = (c ?? {}) as Record<string, unknown>;
    const arch = ARCH_IDS.includes(String(o.suggestedArch)) ? String(o.suggestedArch) : ARCH_IDS[0];
    const sp = (o.suggestedPresets ?? {}) as Record<string, unknown>;
    const presets: Record<string, string> = {};
    for (const cat of Object.keys(PRESET_IDS)) {
      if (PRESET_IDS[cat].includes(String(sp[cat]))) presets[cat] = String(sp[cat]);
    }
    return {
      title: String(o.title ?? "קונספט").slice(0, 120),
      logline: String(o.logline ?? "").slice(0, 300),
      suggestedArch: arch,
      suggestedPresets: presets,
      vibe: String(o.vibe ?? "").slice(0, 200),
    };
  });

  return json({ concepts });
}

async function handleAutoBeats(payload: Record<string, unknown>) {
  const frameCount = Math.max(1, Math.min(12, Number(payload.frameCount) || 6));
  const { status, data } = await callGateway({
    model: TEXT_MODEL,
    messages: [
      { role: "system", content: autoBeatsSystem(payload) },
      { role: "user", content: `Story frame:\n"""${String(payload.storyFrame || payload.title || "").slice(0, 2000)}"""\nWrite the ${frameCount}-shot list now.` },
    ],
    temperature: 0.8,
  });
  if (status !== 200) return json({ error: data?.error?.message || `upstream ${status}` }, status);

  const text = data?.choices?.[0]?.message?.content ?? "";
  let parsed: { frames?: unknown[] };
  try {
    parsed = stripJSON(text) as { frames?: unknown[] };
  } catch (e) {
    return json({ error: "invalid JSON from model: " + String(e) }, 502);
  }

  let frames = (Array.isArray(parsed.frames) ? parsed.frames : []).map((f) => {
    const o = (f ?? {}) as Record<string, unknown>;
    return {
      shotType: SHOT_TYPES.includes(String(o.shotType)) ? String(o.shotType) : "MEDIUM",
      movement: MOVEMENTS.includes(String(o.movement)) ? String(o.movement) : "STATIC",
      beat: String(o.beat ?? "").slice(0, 400),
      dialogue: String(o.dialogue ?? "").slice(0, 300),
    };
  });

  // אורך מדויק: חתוך/רפד ל-frameCount (§6.2)
  if (frames.length > frameCount) frames = frames.slice(0, frameCount);
  while (frames.length < frameCount) frames.push({ shotType: "MEDIUM", movement: "STATIC", beat: "", dialogue: "" });

  return json({ frames });
}

async function handleImage(payload: Record<string, unknown>) {
  const prompt = String(payload.storyboard_image_prompt || "").slice(0, 6000);
  if (!prompt) return json({ error: "missing storyboard_image_prompt" }, 400);

  const { status, data } = await callGateway({
    model: IMAGE_MODEL,
    messages: [{ role: "user", content: prompt }],
    modalities: ["image", "text"],
  });
  if (status !== 200) return json({ error: data?.error?.message || `upstream ${status}` }, status);

  // הגטוויי מחזיר את התמונה כ-data URL בתוך message.images[0].image_url.url
  const url =
    data?.choices?.[0]?.message?.images?.[0]?.image_url?.url ||
    data?.choices?.[0]?.message?.image_url ||
    null;
  if (!url) return json({ error: "no image returned by gateway" }, 502);
  return json({ image: url });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let body: { task?: string; payload?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid JSON body" }, 400);
  }

  const payload = body.payload ?? {};
  try {
    switch (body.task) {
      case "concepts":
        return await handleConcepts(payload);
      case "autoBeats":
        return await handleAutoBeats(payload);
      case "image":
        return await handleImage(payload);
      default:
        return json({ error: "unknown task: " + body.task }, 400);
    }
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
