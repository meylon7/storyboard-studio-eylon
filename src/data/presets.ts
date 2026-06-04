// src/data/presets.ts
// מקור האמת לפריסטים, ל-archetypes ול-vocabulary של השוטים.
// התוכן (ה-IP) הועבר מהגרסה הקיימת. אין לשנות layout strings של archetypes.

export type AspectRatio = "9:16" | "16:9" | "2.39:1" | "1:1";
export type DiaLang = "en" | "he" | "fr" | "es";

export type PresetItem = { id: string; label: string; he?: string };
export type PresetCategory = "lighting" | "camera" | "lens" | "color" | "mood" | "render";
export type PresetState = Record<PresetCategory, string>;

export type Archetype = {
  id: string;
  label: string;
  ex: string;
  desc: string;
  fmt: AspectRatio;
  frames: number;
  suggest: Partial<PresetState>;
  layout: string;
};

export const ARCHETYPES: Archetype[] = [{
  id: "pro_board",
  label: "Pro Production Board",
  ex: "דוגמאות 2, 9",
  desc: "לוח הפקה מקצועי: Character Reference + Set Design + cuts ממוספרים + פתק תאורה/מצב-רוח",
  fmt: "16:9",
  frames: 6,
  suggest: {
    lighting: "volumetric",
    camera: "anamorphic",
    color: "tealorange",
    mood: "epic",
    render: "cinematic",
    lens: "35"
  },
  layout: "A professional dark pre-production board. TOP-LEFT: a character reference strip with multiple turnaround views (front, side, back, close-up, full body, action pose) of the main subject. TOP-RIGHT: an environment / set-design reference panel with location notes. MIDDLE: a horizontal row of numbered storyboard cuts; beneath each cut print focal length + shot type + camera movement + timing. BOTTOM: a lighting / mood / style notes bar with a small color-palette swatch row. A project header along the very top."
}, {
  id: "ugc_vertical",
  label: "UGC Commercial 9:16",
  ex: "דוגמה 3",
  desc: "סטוריבורד מסחרי אנכי: סצנות ממוספרות עם דיאלוג + טיימינג, אווטאר נעול עקבי",
  fmt: "9:16",
  frames: 5,
  suggest: {
    lighting: "studio",
    camera: "static",
    color: "warmfilm",
    mood: "energetic",
    render: "ugc",
    lens: "50"
  },
  layout: "A clean vertical 9:16 UGC commercial storyboard. A bold product / brand title bar at top. Below it a vertical stack of numbered scenes; each scene is a full-width photoreal frame with, beside it, the scene number in a black square, the scene title, a small timing badge, and a DIALOGUE line. The SAME locked avatar / spokesperson appears consistently in every scene. Realistic, authentic, shot-on-phone UGC feel."
}, {
  id: "vlog_grid",
  label: "Daily Vlog Grid",
  ex: "דוגמה 1",
  desc: "גריד פריימים בסגנון מצלמת וידאו: ●REC, חותמת תאריך/שעה, סוללה, רצף של יום",
  fmt: "16:9",
  frames: 9,
  suggest: {
    lighting: "neon",
    camera: "handheld",
    color: "vintage",
    mood: "energetic",
    render: "vintage",
    lens: "24"
  },
  layout: "A daily-vlog grid of camcorder-style frames arranged in a tidy grid covering all frames. Each cell has a numbered tab in the corner, a red ●REC dot with 'REC', a battery icon, and a bottom overlay reading the date, a timestamp, and '1/30 F3.4 ISO100'. Retro point-and-shoot / early-digital look with slight on-camera flash. A hand-lettered title banner across the very top. Chronological progression through a single day."
}, {
  id: "tutorial_steps",
  label: "Tutorial / How-To",
  ex: "דוגמה 4",
  desc: "שלבים ממוספרים: ACTION + תחושה/NUANCE לכל שלב, אסתטיקת תהליך / ASMR",
  fmt: "9:16",
  frames: 9,
  suggest: {
    lighting: "softwindow",
    camera: "static",
    color: "earthy",
    mood: "calm",
    render: "cinematic",
    lens: "50"
  },
  layout: "A how-to / tutorial storyboard on a dark wood-textured background. A title banner at top with total duration, aspect ratio, and style. Below, numbered step cards in a grid; each card shows the step number badge, a photoreal frame of that step, an 'ACTION:' line describing what is done, and a 'FEEL / NUANCE:' line describing the sensory mood. Process-driven, satisfying, ASMR aesthetic."
}, {
  id: "concept_art",
  label: "Cinematic Concept Art",
  ex: "דוגמה 5",
  desc: "גריד ציורי קולנועי: פריימים painterly עם כיתובי voiceover/דיאלוג על פריימים מרכזיים",
  fmt: "16:9",
  frames: 8,
  suggest: {
    lighting: "overcast",
    camera: "crane",
    color: "desat",
    mood: "dramatic",
    render: "concept",
    lens: "anamorphic-lens"
  },
  layout: "A cinematic concept-art storyboard: a clean grid of painterly, illustrated frames with thin gutters only. On key frames overlay a small caption box with voiceover or dialogue text. A continuous narrative reads left-to-right, top-to-bottom. Consistent art direction, color, and lighting across all panels."
}, {
  id: "real_estate",
  label: "Tour / Real-Estate Board",
  ex: "דוגמה 6",
  desc: "לוח מגזיני: כותרת + ציטוט + אווטאר מנחה, כרטיסי חללים עם SEQUENCE/CAMERA/ACTION + מפת תנועה",
  fmt: "16:9",
  frames: 6,
  suggest: {
    lighting: "softwindow",
    camera: "steadicam",
    color: "warmfilm",
    mood: "calm",
    render: "cinematic",
    lens: "24"
  },
  layout: "A premium magazine-style tour board (real-estate / lifestyle). TOP: a large headline + an italic quote + a presenter / avatar reference strip (full body + 3/4 + profile). MAIN GRID: numbered space / section cards, each with a photoreal frame and three labeled notes — SEQUENCE, CAMERA, AVATAR / ACTION. SIDE PANELS: 'Camera Gear & Movement', 'Lighting Style', a 'Color & Materials' swatch row, and a small floor-plan 'Movement Map'. Warm editorial palette."
}, {
  id: "character_sheet",
  label: "Character Sheet + Storyboard",
  ex: "דוגמאות 8, 10",
  desc: "פוסטר דמות: hero + פרופיל + storyboard panels עם CAMERA/MUSIC/SOUND + wardrobe + locations",
  fmt: "16:9",
  frames: 7,
  suggest: {
    lighting: "golden",
    camera: "dolly",
    color: "vibrant",
    mood: "epic",
    render: "cinematic",
    lens: "35"
  },
  layout: "A character + storyboard poster sheet. LEFT COLUMN: a hero shot of the character, a profile block (name, age, style, quote), and an ABOUT / lifestyle list. MAIN AREA: numbered storyboard panels; under each panel print CAMERA / MOVEMENT, MUSIC, and SOUND notes. BOTTOM STRIPS: 'Wardrobe & Gear' product cutouts, 'Personality & Skills' bullets, and 'Locations & Conditions' thumbnails. Bold editorial poster styling, consistent character identity throughout."
}, {
  id: "mood_grid",
  label: "Mood / Reference Grid",
  ex: "דוגמה 7",
  desc: "קולאז' אווירה ללא טקסט הפקה: מיקום, תאורה וסטיילינג — להגדרת השפה הוויזואלית",
  fmt: "16:9",
  frames: 6,
  suggest: {
    lighting: "softwindow",
    camera: "static",
    color: "earthy",
    mood: "calm",
    render: "cinematic",
    lens: "35"
  },
  layout: "A cohesive mood / reference grid: an asymmetric collage of atmosphere, location, lighting, and styling references for the project — NO production text or labels. Every tile shares one palette and one lighting language to define the visual world. Magazine collage composition."
}];

export const PRESETS: Record<string, PresetItem[]> = {
  format: [{
    id: "9:16",
    label: "אנכי 9:16",
    he: "לרילז / טיקטוק / שורטס"
  }, {
    id: "16:9",
    label: "אופקי 16:9",
    he: "יוטיוב / פורמט סטנדרטי"
  }, {
    id: "2.39:1",
    label: "סינמסקופ 2.39:1",
    he: "קולנועי רחב במיוחד"
  }, {
    id: "1:1",
    label: "ריבוע 1:1",
    he: "פיד אינסטגרם / קרוסלה"
  }],
  lighting: [{
    id: "golden",
    label: "Golden Hour",
    he: "אור זהוב חמים של שקיעה, צללים ארוכים ורכים"
  }, {
    id: "noir",
    label: "Cinematic Noir",
    he: "ניגודיות גבוהה, צללים עמוקים, אווירה מסתורית"
  }, {
    id: "neon",
    label: "Neon Night",
    he: "לילה עירוני עם נאונים והשתקפויות צבעוניות"
  }, {
    id: "softwindow",
    label: "Soft Window Light",
    he: "אור חלון רך וטבעי, ביתי ונעים"
  }, {
    id: "studio",
    label: "Studio Beauty",
    he: "תאורת במה אחידה ומחמיאה, נקייה (יופי/UGC)"
  }, {
    id: "overcast",
    label: "Overcast Moody",
    he: "אור מעונן מפוזר, מאופק ודרמטי-עדין"
  }, {
    id: "volumetric",
    label: "Volumetric Haze",
    he: "קרני אור נראות דרך אובך, עומק אטמוספרי"
  }, {
    id: "rim",
    label: "Rim / Backlight",
    he: "תאורה אחורית שמפרידה את הנושא מהרקע בקו אור"
  }, {
    id: "bluehour",
    label: "Blue Hour",
    he: "דמדומים כחולים רכים אחרי השקיעה"
  }, {
    id: "candlelit",
    label: "Candlelit",
    he: "אור נרות/אש חם ומרצד, אינטימי"
  }, {
    id: "highkey",
    label: "High Key",
    he: "תאורה בהירה ואחידה כמעט ללא צללים, אופטימי"
  }, {
    id: "lowkey",
    label: "Low Key",
    he: "רוב הפריים בצללים, נקודות אור בודדות, דרמטי"
  }, {
    id: "practical",
    label: "Practical Lights",
    he: "מקורות אור בתוך הפריים — מנורות, שלטים, נרות"
  }, {
    id: "hardflash",
    label: "Hard Flash",
    he: "פלאש ישיר קשה, אסתטיקת מסיבה / סטרים-פוטו"
  }],
  camera: [{
    id: "anamorphic",
    label: "Anamorphic Cinematic",
    he: "עומק שדה קולנועי, bokeh אובלי, מראה יוקרתי"
  }, {
    id: "handheld",
    label: "Handheld POV",
    he: "אחיזת יד אותנטית, אנרגטי, גוף-ראשון"
  }, {
    id: "drone",
    label: "Drone / Aerial",
    he: "מבט-על נרחב, תנועה חלקה מהאוויר"
  }, {
    id: "dolly",
    label: "Dolly Push-In",
    he: "התקרבות איטית ומכוונת אל הנושא"
  }, {
    id: "static",
    label: "Static Tripod",
    he: "פריים יציב ונשלט, מורכב בקפידה"
  }, {
    id: "crane",
    label: "Crane Down",
    he: "ירידת מנוף שחושפת מרחב, תחושה אפית"
  }, {
    id: "fpv",
    label: "FPV Dynamic",
    he: "טיסה מהירה שחודרת חללים, אנרגטי מאוד"
  }, {
    id: "steadicam",
    label: "Steadicam Follow",
    he: "מעקב חלק אחרי הנושא בתנועה"
  }, {
    id: "gimbal",
    label: "Gimbal Glide",
    he: "תנועה חלקה ויציבה על מייצב"
  }, {
    id: "orbital",
    label: "Orbital",
    he: "הקפה סביב הנושא ב-360 מעלות"
  }, {
    id: "whippan",
    label: "Whip Pan",
    he: "סיבוב מהיר שמטשטש — מעבר אנרגטי בין שוטים"
  }, {
    id: "dutch",
    label: "Dutch Angle",
    he: "זווית מוטה שיוצרת מתח ואי-יציבות"
  }, {
    id: "topdown",
    label: "Top-Down",
    he: "מבט-על ישר מלמעלה (flat-lay)"
  }, {
    id: "zoom",
    label: "Zoom",
    he: "זום אופטי פנימה או החוצה"
  }],
  lens: [{
    id: "14",
    label: "14mm Ultra-Wide",
    he: "אולטרה-רחב, פרספקטיבה דרמטית ועיוות קל"
  }, {
    id: "24",
    label: "24mm Wide",
    he: "רחב — מתאים לסביבה ולשוט פתיחה"
  }, {
    id: "35",
    label: "35mm",
    he: "רחב-טבעי, פופולרי לסיפור"
  }, {
    id: "50",
    label: "50mm",
    he: "מבט טבעי קרוב לעין האנושית"
  }, {
    id: "85",
    label: "85mm Portrait",
    he: "פורטרט מחמיא עם רקע מטושטש"
  }, {
    id: "100",
    label: "100mm Macro",
    he: "מאקרו לקלוז-אפ קיצוני של פרטים"
  }, {
    id: "135",
    label: "135mm Tele",
    he: "טלה-פוטו, דחיסת רקע ובידוד הנושא"
  }, {
    id: "anamorphic-lens",
    label: "Anamorphic Wide",
    he: "רחב אנמורפי עם flares אופקיים קולנועיים"
  }, {
    id: "fisheye",
    label: "Fisheye",
    he: "עין דג — עיוות קיצוני ועגול"
  }],
  color: [{
    id: "tealorange",
    label: "Teal & Orange",
    he: "הניגוד הקולנועי הקלאסי — חם מול קר"
  }, {
    id: "desat",
    label: "Desaturated Grey",
    he: "רוויה נמוכה, ריאליסטי-קודר ומאופק"
  }, {
    id: "warmfilm",
    label: "Warm Film",
    he: "גרעין פילם וגוונים חמים, נוסטלגי"
  }, {
    id: "bw",
    label: "High Contrast B&W",
    he: "שחור-לבן דרמטי בניגוד חזק"
  }, {
    id: "pastel",
    label: "Pastel Soft",
    he: "גוונים רכים ובהירים, אוורירי וחלומי"
  }, {
    id: "vibrant",
    label: "Vibrant Pop",
    he: "צבעים רוויים וחיים, אנרגטי"
  }, {
    id: "earthy",
    label: "Muted Earthy",
    he: "טונים טבעיים חמים, אורגני ואמין"
  }, {
    id: "bleach",
    label: "Bleach Bypass",
    he: "רוויה נמוכה וניגוד גבוה — מראה קשוח"
  }, {
    id: "goldengrade",
    label: "Golden Warm",
    he: "גוונים זהובים-חמים שולטים בכל הפריים"
  }, {
    id: "coolblue",
    label: "Cool Blue",
    he: "גוון כחול קר, מרוחק וטכנולוגי"
  }, {
    id: "sepia",
    label: "Sepia",
    he: "חום-נוסטלגי, מראה תצלום ישן"
  }, {
    id: "neongrade",
    label: "Neon Pop",
    he: "צבעי נאון רוויים — מגנטה, ציאן, סגול"
  }],
  mood: [{
    id: "poetic",
    label: "Poetic",
    he: "פיוטי, מהורהר ומרגש"
  }, {
    id: "mysterious",
    label: "Mysterious",
    he: "מסתורי, מותח וחשאי"
  }, {
    id: "epic",
    label: "Epic",
    he: "אפי, גדול-ממדים, קולנועי"
  }, {
    id: "energetic",
    label: "Energetic",
    he: "אנרגטי, מהיר וקצבי"
  }, {
    id: "calm",
    label: "Calm",
    he: "רגוע, שליו ונושם"
  }, {
    id: "dramatic",
    label: "Dramatic",
    he: "דרמטי, עוצמתי ורגשי"
  }, {
    id: "nostalgic",
    label: "Nostalgic",
    he: "נוסטלגי, מתוק-עצוב, מלא געגוע"
  }, {
    id: "tense",
    label: "Tense",
    he: "מתוח ודרוך, בונה ציפייה"
  }, {
    id: "romantic",
    label: "Romantic",
    he: "רומנטי, רך ואינטימי"
  }, {
    id: "whimsical",
    label: "Whimsical",
    he: "שובב, קליל ומשחקי"
  }, {
    id: "uplifting",
    label: "Uplifting",
    he: "מרומם, אופטימי ומעורר השראה"
  }, {
    id: "eerie",
    label: "Eerie",
    he: "מצמרר ולא-נעים, על סף האימה"
  }],
  render: [{
    id: "cinematic",
    label: "Cinematic Realistic",
    he: "פוטוריאליסטי באיכות קולנוע"
  }, {
    id: "ugc",
    label: "UGC Authentic",
    he: "נראה אמיתי, מצולם בטלפון, אמין"
  }, {
    id: "concept",
    label: "Concept Art",
    he: "ציורי, painterly, אילוסטרציה"
  }, {
    id: "3d",
    label: "3D Animated",
    he: "תלת-ממד מלוטש בסגנון אנימציה"
  }, {
    id: "anime",
    label: "Anime",
    he: "סגנון אנימה / מאנגה יפני"
  }, {
    id: "vintage",
    label: "Vintage VHS",
    he: "מראה וידאו ישן, גרעין וחותמת תאריך"
  }, {
    id: "documentary",
    label: "Documentary",
    he: "תיעודי, אותנטי, יד אוחזת"
  }, {
    id: "product",
    label: "Product Hero",
    he: "צילום מוצר מלוטש, נקי ומסחרי"
  }, {
    id: "claymation",
    label: "Claymation",
    he: "אנימציית חימר / סטופ-מושן"
  }, {
    id: "watercolor",
    label: "Watercolor",
    he: "צבעי מים, ציורי ורך"
  }, {
    id: "hyperreal",
    label: "Hyperreal",
    he: "היפר-ריאליסטי, פרטים חדים מהמציאות"
  }]
};
export const labelOf = (cat: string, id: string): string =>
  PRESETS[cat]?.find((p) => p.id === id)?.label || id;
export const DIA_LANGS: { id: DiaLang; label: string }[] = [{
  id: "en",
  label: "English (מומלץ ל-lip-sync)"
}, {
  id: "he",
  label: "עברית"
}, {
  id: "fr",
  label: "Français"
}, {
  id: "es",
  label: "Español"
}];

/* ---- shot vocab + deterministic defaults ---- */
export const SHOT_TYPES = ["EXTREME WIDE", "WIDE", "MEDIUM", "CLOSE-UP", "ECU", "POV", "OVER-THE-SHOULDER"] as const;
export const MOVEMENTS = ["STATIC", "SLOW DOLLY IN", "SLOW DOLLY OUT", "PUSH-IN", "TRACK ALONGSIDE", "PAN LEFT", "PAN RIGHT", "CRANE DOWN", "TILT UP", "HANDHELD", "MATCH CUT"] as const;
export const LENSES = ["24mm", "35mm", "50mm", "85mm", "100mm macro", "135mm"] as const;

export type ShotType = (typeof SHOT_TYPES)[number];
export type Movement = (typeof MOVEMENTS)[number];

export const lensForShot = (st: string): string =>
  st.includes("EXTREME WIDE") ? "24mm"
  : st.includes("WIDE") ? "35mm"
  : st === "MEDIUM" ? "50mm"
  : st === "CLOSE-UP" ? "85mm"
  : st === "ECU" ? "100mm macro"
  : "50mm";

export const archOf = (id: string | null): Archetype | undefined =>
  ARCHETYPES.find((a) => a.id === id);
