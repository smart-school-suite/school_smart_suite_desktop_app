import { useEffect, useRef, useState } from "react";
import { tr } from "../../../../../i18n/T";

/**
 * Lets a whole-number field be typed into freely. While the field has focus
 * the text is a draft: any digits can be typed (so "10" is reachable even
 * when the minimum is 4), and the value updates as soon as the draft is in
 * range. Enter or leaving the field commits it, pulled into range; an empty
 * field keeps the previous value; Escape puts back the value from before the
 * typing.
 *
 * Shortcuts (in the field, and anywhere in a wrapper given `onShortcutKeyDown`):
 *   ↑ / ↓ or + / −    one more / one less (Shift: five)
 *   Page Up / Down    ten more / ten less
 *   Home / End        the minimum / the maximum
 *   → / ←             one more / one less, outside the field (in it they move the caret)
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

  const setTo = (next) => {
    const value = clamp(next);
    setDraft(null);
    if (value !== current) onChange(value);
  };
  // From empty, either direction lands on the minimum.
  const step = (by) => setTo((parsed ?? current ?? min - by) + by);

  // The shortcut for a key, or null. `inField`: arrows left / right keep moving the caret.
  const shortcutFor = (event, inField) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return null;
    const by = event.shiftKey ? 5 : 1;
    switch (event.key) {
      case "ArrowUp":
      case "+":
      case "=":
        return () => step(by);
      case "ArrowDown":
      case "-":
      case "_":
        return () => step(-by);
      case "ArrowRight":
        return inField ? null : () => step(by);
      case "ArrowLeft":
        return inField ? null : () => step(-by);
      case "PageUp":
        return () => step(10);
      case "PageDown":
        return () => step(-10);
      case "Home":
        return () => setTo(min);
      case "End":
        return () => setTo(max);
      default:
        return null;
    }
  };
  const runShortcut = (event, inField) => {
    const action = shortcutFor(event, inField);
    if (!action) return;
    event.preventDefault();
    action();
    // Keep the new number selected in the field, so typing next replaces it.
    if (inField) {
      const field = event.currentTarget;
      requestAnimationFrame(() => document.activeElement === field && field.select());
    }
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
    // For a wrapper around the field and its buttons; the field handles its own keys.
    onShortcutKeyDown: (event) => {
      if (event.defaultPrevented) return;
      runShortcut(event, false);
    },
    inputProps: {
      type: "text",
      inputMode: "numeric",
      autoComplete: "off",
      "aria-keyshortcuts": tr("ArrowUp ArrowDown + - PageUp PageDown Home End"),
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
        } else {
          runShortcut(event, true);
        }
      },
    },
  };
}
