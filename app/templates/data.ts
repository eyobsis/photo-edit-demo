export type TemplateSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type TemplateDefinition = {
  id: string;
  name: string;
  ratio: string;
  description: string;
  background: string;
  thumbnail: string;
  canvasSize: { width: number; height: number };
  slot: TemplateSlot;
  slots?: TemplateSlot[];
  tags?: string[];
  accentEmoji?: string;
  mood?: string;
  boothCategory?: "classic" | "festival" | "brand" | "vip" | "romantic" | "studio";
  shotCount?: number;
};

type GradientCircle = {
  cx: number;
  cy: number;
  r: number;
  color: string;
  opacity?: number;
};

const sanitize = (value: string) => value.replace(/[^a-zA-Z0-9]/g, "");

const createGradientBackground = ({
  colors,
  circles = [],
  width = 1000,
  height = 1400,
}: {
  colors: string[];
  circles?: GradientCircle[];
  width?: number;
  height?: number;
}) => {
  const gradientId = `g${sanitize(colors.join(""))}${width}${height}`;
  const stops = colors
    .map((color, index) => {
      const offset = colors.length === 1 ? 100 : (index / (colors.length - 1)) * 100;
      return `<stop offset="${offset}%" stop-color="${color}" />`;
    })
    .join("");
  const circlesMarkup = circles
    .map(
      ({ cx, cy, r, color, opacity = 0.35 }) =>
        `<circle cx="${cx}%" cy="${cy}%" r="${r}%" fill="${color}" opacity="${opacity}" />`,
    )
    .join("");
  const svg = `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
          ${stops}
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" fill="url(#${gradientId})" rx="48" ry="48" />
      ${circlesMarkup}
    </svg>
  `;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const backgrounds = {
  sunrise: createGradientBackground({
    colors: ["#fee2e2", "#fde4f8", "#dbeafe"],
    circles: [
      { cx: 20, cy: 30, r: 18, color: "#fcd34d", opacity: 0.4 },
      { cx: 80, cy: 70, r: 24, color: "#fb7185", opacity: 0.25 },
    ],
  }),
  cotton: createGradientBackground({
    colors: ["#f5f3ff", "#fce7f3", "#e0f2fe"],
    circles: [
      { cx: 30, cy: 60, r: 20, color: "#c7d2fe", opacity: 0.4 },
      { cx: 70, cy: 30, r: 18, color: "#fbcfe8", opacity: 0.35 },
    ],
  }),
  lilac: createGradientBackground({
    colors: ["#fdf2f8", "#ede9fe", "#cffafe"],
    circles: [
      { cx: 60, cy: 20, r: 20, color: "#fda4af", opacity: 0.3 },
      { cx: 40, cy: 80, r: 22, color: "#a5b4fc", opacity: 0.35 },
    ],
  }),
  strip: createGradientBackground({
    colors: ["#fff7ed", "#ffe4e6", "#e0f2fe"],
    circles: [
      { cx: 50, cy: 10, r: 18, color: "#fbbf24", opacity: 0.4 },
      { cx: 15, cy: 75, r: 26, color: "#fb7185", opacity: 0.25 },
      { cx: 85, cy: 65, r: 22, color: "#38bdf8", opacity: 0.25 },
    ],
  }),
  aurora: createGradientBackground({
    colors: ["#fce7f3", "#fecdd3", "#fee2e2"],
    circles: [
      { cx: 35, cy: 35, r: 22, color: "#fb7185", opacity: 0.35 },
      { cx: 75, cy: 60, r: 18, color: "#f97316", opacity: 0.35 },
    ],
  }),
  duo: createGradientBackground({
    colors: ["#ecfccb", "#fef9c3", "#fce7f3"],
    circles: [
      { cx: 30, cy: 30, r: 20, color: "#bef264", opacity: 0.35 },
      { cx: 70, cy: 70, r: 20, color: "#fb7185", opacity: 0.3 },
    ],
  }),
  quad: createGradientBackground({
    colors: ["#e0f2fe", "#ede9fe", "#fdf4ff"],
    circles: [
      { cx: 60, cy: 40, r: 20, color: "#60a5fa", opacity: 0.3 },
      { cx: 30, cy: 70, r: 22, color: "#f472b6", opacity: 0.3 },
    ],
  }),
  neon: createGradientBackground({
    colors: ["#312e81", "#1e1b4b", "#1f2937"],
    circles: [
      { cx: 25, cy: 25, r: 18, color: "#34d399", opacity: 0.4 },
      { cx: 75, cy: 65, r: 26, color: "#a855f7", opacity: 0.35 },
    ],
  }),
  brand: createGradientBackground({
    colors: ["#fff1f2", "#fef3c7", "#dcfce7"],
    circles: [
      { cx: 50, cy: 20, r: 25, color: "#fda4af", opacity: 0.3 },
      { cx: 80, cy: 70, r: 18, color: "#34d399", opacity: 0.3 },
    ],
  }),
  festival: createGradientBackground({
    colors: ["#fee2fe", "#fbcfe8", "#bfdbfe"],
    circles: [
      { cx: 20, cy: 35, r: 18, color: "#f87171", opacity: 0.35 },
      { cx: 70, cy: 70, r: 24, color: "#c084fc", opacity: 0.35 },
    ],
  }),
};

export const templates: TemplateDefinition[] = [
  {
    id: "sunset-classic",
    name: "Sunset Classic",
    ratio: "3:2",
    description: "Soft peach tones with a cinematic hero slot for wide shots.",
    background: backgrounds.sunrise,
    thumbnail: backgrounds.sunrise,
    canvasSize: { width: 900, height: 600 },
    slot: { x: 110, y: 70, width: 680, height: 460 },
    tags: ["classic", "booth", "warm"],
    accentEmoji: "🌅",
    mood: "Sunset glow",
    boothCategory: "classic",
  },
  {
    id: "modern-square",
    name: "Modern Square",
    ratio: "1:1",
    description: "Bordered matte square favored for Instagram proof prints.",
    background: backgrounds.cotton,
    thumbnail: backgrounds.cotton,
    canvasSize: { width: 900, height: 900 },
    slot: { x: 120, y: 160, width: 660, height: 580 },
    tags: ["square", "brand", "booth"],
    accentEmoji: "◻️",
    mood: "Gallery white",
    boothCategory: "brand",
  },
  {
    id: "story-bright",
    name: "Story Bright",
    ratio: "4:5",
    description: "Vertical pastel option ideal for portrait storytelling.",
    background: backgrounds.lilac,
    thumbnail: backgrounds.lilac,
    canvasSize: { width: 900, height: 1200 },
    slot: { x: 120, y: 150, width: 660, height: 900 },
    tags: ["romantic", "booth"],
    accentEmoji: "📖",
    mood: "Editorial pastel",
    boothCategory: "romantic",
  },
  {
    id: "strip-triple",
    name: "Photo Strip Triple",
    ratio: "3:4",
    description: "Three-slot strip layout for photo booth sequences.",
    background: backgrounds.strip,
    thumbnail: backgrounds.strip,
    canvasSize: { width: 900, height: 1200 },
    slot: { x: 150, y: 140, width: 600, height: 260 },
    slots: [
      { x: 150, y: 140, width: 600, height: 260 },
      { x: 150, y: 470, width: 600, height: 260 },
      { x: 150, y: 800, width: 600, height: 260 },
    ],
    tags: ["strip", "classic", "booth"],
    accentEmoji: "🎞️",
    mood: "Retro booth",
    boothCategory: "classic",
    shotCount: 3,
  },
  {
    id: "aurora-film",
    name: "Aurora Film",
    ratio: "3:2",
    description: "Matte frame with aurora gradients wrapping the shot.",
    background: backgrounds.aurora,
    thumbnail: backgrounds.aurora,
    canvasSize: { width: 1000, height: 700 },
    slot: { x: 150, y: 110, width: 700, height: 480 },
    tags: ["booth", "studio"],
    accentEmoji: "🌌",
    mood: "Soft neon",
    boothCategory: "studio",
  },
  {
    id: "halo-duo",
    name: "Halo Duo",
    ratio: "3:4",
    description: "Split column layout for couple moments and besties.",
    background: backgrounds.duo,
    thumbnail: backgrounds.duo,
    canvasSize: { width: 900, height: 1200 },
    slot: { x: 140, y: 140, width: 260, height: 900 },
    slots: [
      { x: 140, y: 140, width: 260, height: 900 },
      { x: 500, y: 140, width: 260, height: 900 },
    ],
    tags: ["duo", "festival", "booth"],
    accentEmoji: "💞",
    mood: "Couple glow",
    boothCategory: "romantic",
    shotCount: 2,
  },
  {
    id: "metro-quad",
    name: "Metro Quad",
    ratio: "1:1",
    description: "Four perfectly spaced squares for brand recaps.",
    background: backgrounds.quad,
    thumbnail: backgrounds.quad,
    canvasSize: { width: 900, height: 900 },
    slot: { x: 120, y: 120, width: 280, height: 280 },
    slots: [
      { x: 120, y: 120, width: 280, height: 280 },
      { x: 500, y: 120, width: 280, height: 280 },
      { x: 120, y: 500, width: 280, height: 280 },
      { x: 500, y: 500, width: 280, height: 280 },
    ],
    tags: ["brand", "grid", "booth"],
    accentEmoji: "🧊",
    mood: "Minimal grid",
    boothCategory: "brand",
    shotCount: 4,
  },
  {
    id: "midnight-neon",
    name: "Midnight Neon",
    ratio: "3:4",
    description: "High-contrast neon matte with a center canvas.",
    background: backgrounds.neon,
    thumbnail: backgrounds.neon,
    canvasSize: { width: 900, height: 1200 },
    slot: { x: 180, y: 160, width: 540, height: 880 },
    tags: ["vip", "after-dark", "booth"],
    accentEmoji: "🌃",
    mood: "Neon rave",
    boothCategory: "vip",
  },
  {
    id: "brand-wall",
    name: "Brand Wall",
    ratio: "3:2",
    description: "Wide split with headline and sticker-friendly footer.",
    background: backgrounds.brand,
    thumbnail: backgrounds.brand,
    canvasSize: { width: 1000, height: 700 },
    slot: { x: 110, y: 120, width: 520, height: 460 },
    slots: [
      { x: 110, y: 120, width: 520, height: 460 },
      { x: 660, y: 120, width: 220, height: 460 },
    ],
    tags: ["brand", "sponsor", "booth"],
    accentEmoji: "🪩",
    mood: "Sponsor wall",
    boothCategory: "brand",
    shotCount: 2,
  },
  {
    id: "festival-strip",
    name: "Festival Strip",
    ratio: "3:4",
    description: "Four skinny frames for festivals and campus pop-ups.",
    background: backgrounds.festival,
    thumbnail: backgrounds.festival,
    canvasSize: { width: 900, height: 1200 },
    slot: { x: 200, y: 120, width: 500, height: 200 },
    slots: [
      { x: 200, y: 120, width: 500, height: 200 },
      { x: 200, y: 360, width: 500, height: 200 },
      { x: 200, y: 600, width: 500, height: 200 },
      { x: 200, y: 840, width: 500, height: 200 },
    ],
    tags: ["festival", "strip", "booth"],
    accentEmoji: "🎡",
    mood: "Fairground candy",
    boothCategory: "festival",
    shotCount: 4,
  },
];

export const getTemplateById = (id?: string | null) =>
  templates.find((tpl) => tpl.id === id) ?? templates[0];

export const templateOptions = templates.map((tpl) => ({
  id: tpl.id,
  label: tpl.name,
  ratio: tpl.ratio,
}));

export type PhotoBoothLayout = {
  id: string;
  name: string;
  ratio: string;
  description: string;
  accentEmoji: string;
  boothCategory: string;
  shotCount: number;
  thumbnail: string;
  tags: string[];
  mood?: string;
};

export const photoBoothLayouts: PhotoBoothLayout[] = templates
  .filter((tpl) => tpl.tags?.includes("booth"))
  .map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    ratio: tpl.ratio,
    description: tpl.description,
    accentEmoji: tpl.accentEmoji ?? "✨",
    boothCategory: tpl.boothCategory ?? "studio",
    shotCount: tpl.shotCount ?? tpl.slots?.length ?? 1,
    thumbnail: tpl.thumbnail,
    tags: tpl.tags ?? [],
    mood: tpl.mood,
  }));
