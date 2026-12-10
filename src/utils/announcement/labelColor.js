/**
 * A label's colour as { color_light, color_thick }. The API sends it as a JSON
 * string, but a label picked in a form keeps it as an object, so accept both.
 */
export function parseLabelColor(color) {
  if (!color) return {};
  if (typeof color === "object") return color;
  try {
    return JSON.parse(color) ?? {};
  } catch {
    return {};
  }
}
