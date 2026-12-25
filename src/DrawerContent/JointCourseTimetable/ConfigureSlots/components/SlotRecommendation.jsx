import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { TimeSpan } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import Button from "../../../../components/Buttons/Button";
import T, { tr } from "../../../../i18n/T";
const reveal = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.18, ease: "easeInOut" },
};

/**
 * A pending suggestion for one slot. Nothing changes until "Use this slot"
 * is pressed, and the fields stay editable afterwards.
 */
function SlotRecommendation({ entry, onAccept, onRecalculate, onDismiss, onSelect, onToggleAlternatives }) {
  if (!entry) return null;

  if (entry.status === "loading") {
    return (
      <div className="jcs-rec jcs-rec--muted">
        <Icon icon="lucide:loader-circle" width={16} height={16} className="ctl-spin" />
        <span><T>Looking for a time when the lecturer and a hall are both free…</T></span>
      </div>
    );
  }

  if (entry.status !== "ready") {
    return (
      <div className={`jcs-rec ${entry.status === "error" ? "jcs-rec--danger" : "jcs-rec--muted"}`}>
        <Icon
          icon={entry.status === "error" ? "lucide:circle-alert" : "lucide:calendar-x-2"}
          width={16}
          height={16}
        />
        <span className="flex-grow-1">{entry.message}</span>
        <Button variant="link" onClick={onRecalculate}>
          <T>Try again</T>
        </Button>
        <Button variant="ghost" size="sm" onClick={onDismiss}>
          <T>Dismiss</T>
        </Button>
      </div>
    );
  }

  const option = entry.options[entry.selected];
  const alternatives = entry.options.length - 1;

  return (
    <div className="jcs-rec jcs-rec--ready flex-column align-items-stretch">
      <div className="d-flex flex-row align-items-start gap-2">
        <Icon icon="lucide:sparkles" width={16} height={16} className="jcs-rec__icon" />
        <div className="d-flex flex-column gap-1 flex-grow-1">
          <span className="jcs-rec__eyebrow"><T>Suggested slot · not applied yet</T></span>
          <span className="d-flex flex-row flex-wrap align-items-center gap-2 fw-medium">
            <TimeSpan start={option.start_time} end={option.end_time} />
            <span className="jcs-dot" aria-hidden="true" />
            <span>{option.hall_name}</span>
          </span>
          <span className="jcs-rec__why">{option.explanation}</span>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {entry.showAlternatives && alternatives > 0 && (
          <motion.ul className="jcs-alts" {...reveal}>
            {entry.options.map((item, index) =>
              index === entry.selected ? null : (
              <li key={item.key}>
                <button
                  type="button"
                  className="jcs-alt"
                  title={tr("Show this option as the suggestion")}
                  onClick={() => onSelect(index)}
                >
                  <TimeSpan start={item.start_time} end={item.end_time} showDuration={false} />
                  <span className="text-truncate">{item.hall_name}</span>
                  {item.hall_capacity ? (
                    <span className="jcs-field-hint ms-auto">{item.hall_capacity} seats</span>
                  ) : null}
                </button>
              </li>
              ),
            )}
          </motion.ul>
        )}
      </AnimatePresence>

      <div className="jcs-rec__actions">
        <Button size="sm" onClick={onAccept}>
          <Icon icon="lucide:check" width={14} height={14} />
          <span><T>Use this slot</T></span>
        </Button>
        {alternatives > 0 && (
          <Button variant="link" onClick={onToggleAlternatives}>
            {entry.showAlternatives
              ? tr("Hide alternatives")
              : tr("View {{alternatives}} alternative{{value}}", { alternatives, value: alternatives === 1 ? "" : tr("s") })}
          </Button>
        )}
        <Button variant="link" onClick={onRecalculate}>
          <Icon icon="lucide:refresh-cw" width={14} height={14} />
          <span><T>Recalculate</T></span>
        </Button>
        <Button variant="ghost" size="sm" className="ms-auto" onClick={onDismiss}>
          <T>Dismiss</T>
        </Button>
      </div>
    </div>
  );
}

export default SlotRecommendation;
