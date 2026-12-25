/**
 * What the corner notice should say for an update snapshot:
 * "downloading" | "failed" | "ready" | "installing" | null (nothing to show).
 * Checks, and checks that fail, never show a notice; Settings reports those.
 */
export function noticeStage(snapshot) {
  if (!snapshot?.update) return null;
  switch (snapshot.phase) {
    case "downloading":
    case "ready":
    case "installing":
      return snapshot.phase;
    case "available":
      return snapshot.failure ? "failed" : null;
    default:
      return null;
  }
}

/** 0-100, or null while the size is unknown. */
export function downloadPercent({ downloadedBytes, totalBytes }) {
  if (!totalBytes) return null;
  return Math.min(100, Math.floor((downloadedBytes / totalBytes) * 100));
}

export function megabytes(bytes, locale) {
  const format = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  return new Intl.NumberFormat(locale, format).format(bytes / 1_000_000);
}

/**
 * Splits plain or lightly formatted release notes into blocks:
 * { type: "heading" | "item" | "text", text }.
 */
export function parseReleaseNotes(notes) {
  return (notes ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const text = line.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`(.+?)`/g, "$1");
      const heading = text.match(/^#{1,6}\s+(.*)$/);
      if (heading) return { type: "heading", text: heading[1] };
      const item = text.match(/^[-*•]\s+(.*)$/);
      if (item) return { type: "item", text: item[1] };
      return { type: "text", text };
    });
}
