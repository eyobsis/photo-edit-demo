export type StickerOption = {
  id: string;
  label: string;
  svg: string;
};

const heartSvg = `<svg width="220" height="220" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">
  <path d="M110 190 L40 110 C18 86 24 48 54 36 C78 26 100 40 110 60 C120 40 142 26 166 36 C196 48 202 86 180 110 L110 190 Z" fill="#f472b6" stroke="#fb7185" stroke-width="6" stroke-linejoin="round"/>
</svg>`;

const starSvg = `<svg width="220" height="220" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">
  <polygon points="110,25 134,88 200,92 148,132 164,195 110,160 56,195 72,132 20,92 86,88" fill="#facc15" stroke="#f59e0b" stroke-width="6" stroke-linejoin="round"/>
</svg>`;

const sparkleSvg = `<svg width="220" height="220" viewBox="0 0 220 220" xmlns="http://www.w3.org/2000/svg">
  <circle cx="70" cy="70" r="34" fill="#38bdf8" opacity="0.7"/>
  <circle cx="150" cy="110" r="50" fill="#22d3ee" opacity="0.7"/>
  <circle cx="100" cy="160" r="36" fill="#818cf8" opacity="0.7"/>
</svg>`;

export const stickerOptions: StickerOption[] = [
  { id: "heart", label: "Heart", svg: heartSvg },
  { id: "star", label: "Star", svg: starSvg },
  { id: "sparkle", label: "Bubbles", svg: sparkleSvg },
];
