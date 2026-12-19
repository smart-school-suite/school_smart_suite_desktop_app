import { useEffect, useRef, useState } from "react";

/**
 * Lets a whole-number field be typed into freely. While the field has focus
 * the text is a draft: any digits can be typed (so "10" is reachable even
 * when the minimum is 4), and the value updates as soon as the draft is in
 * range. Enter or leaving the field commits it, pulled into range; an empty
 * field keeps the previous value; Escape puts back the value from before the
 * typing. The
 * arrow keys step by one (Shift: by five).
 *
 *   const field = useNumberDraft({ value, min, max, onChange });
 *   <input {...field.inputProps} />   field.error → "Enter 1–24" while out of range
 */
export function useNumberDraft({ value, min, max, onChange }) {
  const current = Number.isInteger(value) ? value : null;
  const [draft, setDraft] = useState(null);
  // The value before this round of typing, for Escape (typing in range applies at once).
  const before = useRef(current);
  const latest = useRef({ current, onChange });
  latest.current = { current, onChange };
  const clamp = (next) => Math.min(max, Math.max(min, next));
  const parsed = draft === null || draft === "" ? null : Number(draft);
  // Flag only what more digits can't fix: "1" on the way to "12" is fine.
  const outOfRange = parsed !== null && (parsed > max || (parsed < min && parsed * 10 > max));

  const commit = () => {
    if (draft === null) return;
    if (parsed !== null) {
      const next = clamp(parsed);
      if (next !== current) onChange(next);
    }
    setDraft(null);
  };

  const step = (by) => {
    // From empty, either button lands on the minimum.
    const from = parsed ?? current ?? min - by;
    const next = clamp(from + by);
    setDraft(null);
    if (next !== current) onChange(next);
  };

  // Escape reverts the draft. The drawer closes on Escape from a capture
  // listener on document, so catch it first, on window, while editing.
  const editing = draft !== null;
  useEffect(() => {
    if (!editing) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      const { current: now, onChange: change } = latest.current;
      if (before.current !== now) change(before.current);
      setDraft(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [editing]);

  return {
    error: outOfRange ? `Enter ${min}–${max}` : null,
    // Drop the draft, e.g. when − or + is used.
    reset: () => setDraft(null),
    inputProps: {
      type: "text",
      inputMode: "numeric",
      autoComplete: "off",
      value: draft ?? (current ?? ""),
      "aria-invalid": outOfRange || undefined,
      // Select the number so typing replaces it. On mouse up the browser would
      // place the caret and drop the selection, so skip that one mouse up.
      onFocus: (event) => {
        event.target.select();
        event.target.dataset.justFocused = "1";
      },
      onMouseUp: (event) => {
        if (event.currentTarget.dataset.justFocused) {
          event.preventDefault();
          delete event.currentTarget.dataset.justFocused;
        }
      },
      onChange: (event) => {
        const text = event.target.value.replace(/\D/g, "").slice(0, 3);
        if (draft === null) before.current = current;
        setDraft(text);
        const next = text === "" ? null : Number(text);
        if (next !== null && next >= min && next <= max && next !== current) onChange(next);
      },
      onBlur: commit,
      onKeyDown: (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit();
        } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
          event.preventDefault();
          step((event.key === "ArrowUp" ? 1 : -1) * (event.shiftKey ? 5 : 1));
        }
      },
    },
  };
}
