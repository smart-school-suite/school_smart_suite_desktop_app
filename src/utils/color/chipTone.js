// Readable chip colours from a colour a school picked (e.g. a course type's
// text and background colours, which can be any pair and often fail
// contrast). The chip gets a very light shade of the hue for its background
// and a deep shade of the same hue for its text.

const MIN_CONTRAST = 7;

const parseHex = (value) => {
  const hex = String(value ?? "").trim().replace(/^#/, "");
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};

const toHex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

const mix = (rgb, target, amount) => rgb.map((v, i) => v + (target[i] - v) * amount);

const luminance = (rgb) => {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const WHITE = [255, 255, 255];
const BLACK = [0, 0, 0];

/**
 * { background, color } for a chip, from one or two colours of the same hue.
 * The darker of the two carries the hue. Null when neither is a hex colour.
 */
export function chipTone(...colors) {
  const parsed = colors.map(parseHex).filter(Boolean);
  if (parsed.length === 0) return null;
  const base = parsed.reduce((darker, rgb) => (luminance(rgb) < luminance(darker) ? rgb : darker));

  const background = mix(base, WHITE, 0.86);
  let text = base;
  for (let step = 0; step < 20 && contrast(text, background) < MIN_CONTRAST; step += 1) {
    text = mix(text, BLACK, 0.12);
  }
  return { background: toHex(background), color: toHex(text) };
}
