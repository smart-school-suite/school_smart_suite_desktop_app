import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, CircleAlert } from "lucide-react";
import Button from "../Buttons/Button";
import T, { tr } from "../../i18n/T";

/**
 * Parts of the review step of a step-by-step drawer (school event,
 * announcement): what still stops publishing, Edit links and the choice of
 * publishing now or later.
 */

// What still stops publishing, each a shortcut to the step that fixes it.
export function PublishChecklist({ missing, onFix, hint }) {
  return (
    <AnimatePresence initial={false}>
      {missing.length > 0 && (
        <motion.div
          key="checklist"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="rounded-3 p-2 d-flex flex-column gap-2 bg-warning-subtle text-warning-emphasis">
            <div className="d-flex flex-row align-items-center gap-2">
              <CircleAlert size={15} strokeWidth={1.75} />
              <span className="fw-medium">
                {missing.length === 1
                  ? tr("Finish this detail to publish")
                  : tr("Finish these {{missingCount}} details to publish", { missingCount: missing.length })}
              </span>
            </div>
            <div className="d-flex flex-row flex-wrap gap-1">
              {missing.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onFix(item.step)}
                  className="border rounded-pill bg-body d-flex flex-row align-items-center gap-1 px-2 py-1 font-size-xs"
                  style={{ cursor: "pointer", color: "var(--text-primary, inherit)" }}
                >
                  {item.label}
                  <ChevronRight size={12} />
                </button>
              ))}
            </div>
            {hint && <span className="font-size-xs">{hint}</span>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const EditLink = ({ onClick, disabled }) => (
  <Button variant="link" onClick={onClick} disabled={disabled}>
    <T>Edit</T>
  </Button>
);

/**
 * Publish now or later, as two radio cards.
 *   options: [{ type, title, description }]
 */
export function PublicationChoice({ options, value, onChange, disabled, ariaLabel }) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="d-flex flex-row gap-2">
      {options.map((option) => {
        const isSelected = value === option.type;
        return (
          <button
            key={option.type}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.type)}
            disabled={disabled}
            className={`w-50 rounded-3 p-2 d-flex flex-row align-items-start gap-2 text-start ${
              isSelected ? "bg-primary-50" : "border bg-transparent"
            }`}
            style={{
              cursor: "pointer",
              color: "inherit",
              border: isSelected ? "1px solid var(--primary-color-500)" : undefined,
              transition: "background-color 140ms ease, border-color 140ms ease",
            }}
          >
            <span
              className={`d-grid rounded-circle flex-shrink-0 mt-1 ${isSelected ? "" : "border"}`}
              style={{
                width: "0.9rem",
                height: "0.9rem",
                placeItems: "center",
                border: isSelected ? "1px solid var(--primary-color-500)" : undefined,
              }}
              aria-hidden="true"
            >
              {isSelected && <span className="rounded-circle bg-primary-500" style={{ width: "0.45rem", height: "0.45rem" }} />}
            </span>
            <span className="d-flex flex-column">
              <span className="fw-semibold">{option.title}</span>
              <span className="font-size-xs text-iron-500">{option.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
