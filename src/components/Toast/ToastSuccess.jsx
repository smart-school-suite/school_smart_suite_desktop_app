import { useEffect, useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useSelector } from "react-redux";
import TextDisplay from "../TextComponents/TextDisplay";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
import { X } from "lucide-react";

const tx = (value) => (typeof value === "string" ? translateServer(value) : value);

const isTyping = (el) =>
  el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/**
 * Counts down `seconds` while the toast is visible, paused while it is
 * hovered or holds focus so nobody runs out of time reading it.
 */
function useCountdown(seconds, onExpire) {
  const [left, setLeft] = useState(seconds ?? 0);
  const paused = useRef(false);
  const expire = useRef(onExpire);
  expire.current = onExpire;

  useEffect(() => {
    if (!seconds) return undefined;
    let remaining = seconds * 1000;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      if (!paused.current) remaining -= now - last;
      last = now;
      if (remaining <= 0) {
        clearInterval(id);
        expire.current?.();
      }
      setLeft(Math.max(0, Math.ceil(remaining / 1000)));
    }, 200);
    return () => clearInterval(id);
  }, [seconds]);

  return { left, paused };
}

/**
 * `action`: optional { label, onClick, seconds }, e.g. an Undo button under
 * the text. With `seconds`, the button counts down and the toast closes
 * itself at zero; Ctrl/⌘+Z runs the action while the toast is `active`.
 */
function ToastSuccess({ title, description, closeToast, action, active = true }) {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const { left, paused } = useCountdown(action?.seconds, closeToast);
  const hovered = useRef(false);
  const focused = useRef(false);
  const sync = () => {
    paused.current = hovered.current || focused.current;
  };

  const runAction = useRef(action?.onClick);
  runAction.current = action?.onClick;

  useEffect(() => {
    if (!action?.seconds || !active) return undefined;
    const onKey = (e) => {
      if (e.key.toLowerCase() !== "z" || !(e.ctrlKey || e.metaKey)) return;
      if (e.shiftKey || e.altKey || isTyping(document.activeElement)) return;
      e.preventDefault();
      runAction.current?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [action?.seconds, active]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`${darkMode ? "dark-bg-light dark-mode-text dark-mode-border" : "bg-white border"} toast-custom shadow-sm p-2`}
      style={{
        opacity: active ? 1 : 0,
        transition: "opacity 150ms ease-out",
        pointerEvents: active ? undefined : "none",
      }}
      onMouseEnter={() => { hovered.current = true; sync(); }}
      onMouseLeave={() => { hovered.current = false; sync(); }}
      onFocus={() => { focused.current = true; sync(); }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        focused.current = false;
        sync();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && closeToast) {
          e.stopPropagation();
          closeToast();
        }
      }}
    >
      <div className="d-flex flex-row align-items-start w-100 gap-2">
        <div style={{ width: "5%" }} aria-hidden="true">
          <Icon icon="icon-park-outline:check-one" className="text-success" />
        </div>
        <div className="d-flex flex-column" style={{ width: "95%" }}>
          <div className="d-flex flex-row align-items-center w-100 justify-content-between">
            <div className="d-flex flex-row align-items-center font-size-sm gap-2">
              <span aria-hidden="true">
                <Icon icon="oui:generate" />
              </span>
              <span className="fw-bolder">{tx(title)}</span>
            </div>
            {closeToast && (
              <button
                type="button"
                className="border-none bg-transparent"
                aria-label={tr("Dismiss notification")}
                title={tr("Dismiss (Esc)")}
                onClick={() => closeToast()}
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="font-size-sm fw-light">
            <TextDisplay content={tx(description)} maxLength={70} />
          </div>
          {action && (
            <button
              type="button"
              className="align-self-start d-inline-flex align-items-baseline gap-1 border-0 bg-transparent p-0 mt-1 font-size-sm fw-semibold text-primary"
              onClick={action.onClick}
              aria-keyshortcuts={action.seconds ? "Control+Z Meta+Z" : undefined}
              title={action.seconds ? `${tx(action.label)} (Ctrl+Z)` : undefined}
            >
              {tx(action.label)}
              {action.seconds > 0 && (
                <span
                  className="fw-normal opacity-75"
                  style={{ fontVariantNumeric: "tabular-nums" }}
                  aria-hidden="true"
                >
                  {left}s
                </span>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
export default ToastSuccess;
