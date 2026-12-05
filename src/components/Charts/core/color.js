// Colour helpers for charts. Colours are hex strings ("#0ea7e9", "#0af").

export function hexToRgb(hex) {
  let h = String(hex).trim().replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h.slice(0, 6), 16);
  if (Number.isNaN(n)) return { r: 0, g: 0, b: 0 };
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

export function rgbToHex({ r, g, b }) {
  const c = (v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function mix(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex({ r: A.r + (B.r - A.r) * t, g: A.g + (B.g - A.g) * t, b: A.b + (B.b - A.b) * t });
}

// Accepts ["#a", "#b"] (spread evenly) or [{ offset: 0..1, color }].
export function normalizeStops(stops) {
  const list = Array.isArray(stops) ? stops : [stops];
  if (list.length === 0) return [{ offset: 0, color: "#000000" }];
  return list
    .map((stop, i) =>
      typeof stop === "string"
        ? { offset: list.length === 1 ? 0 : i / (list.length - 1), color: stop }
        : { offset: stop.offset ?? 0, color: stop.color }
    )
    .sort((a, b) => a.offset - b.offset);
}

// Colour at position `t` (0..1) along a gradient of stops.
export function colorAt(stops, t) {
  const s = normalizeStops(stops);
  if (t <= s[0].offset) return s[0].color;
  for (let i = 1; i < s.length; i++) {
    if (t <= s[i].offset) {
      const span = s[i].offset - s[i - 1].offset || 1;
      return mix(s[i - 1].color, s[i].color, (t - s[i - 1].offset) / span);
    }
  }
  return s[s.length - 1].color;
}

// WCAG relative luminance of a hex colour (0 = black, 1 = white).
export function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

// Text colour that stays readable on `background`: near-black on light fills, white on dark ones.
export const readableTextColor = (background) => (luminance(background) > 0.36 ? "#1a1a1a" : "#ffffff");
