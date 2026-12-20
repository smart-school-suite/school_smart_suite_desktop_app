import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useState } from "react";
import "../../../styles/constraintWizard.css";
import ImportSteps from "../../Import/ImportSteps";
import Button from "../../Buttons/Button";
import { tr } from "../../../i18n/T";
/**
 * Shared frame for every semester-timetable constraint drawer.
 *
 * The shell owns the header (just the constraint name: people opened it from
 * its category and know whether it is hard or soft) and the step bar,
 * the same compact one as the import dialog (ImportSteps). Each step renders
 * <WizardStep> for its own body and footer, and
 * keeps receiving the same props the steps used before:
 * handleClose, currentStep, fullStep, nextStep, previousStep, handleNavigate,
 * drawerData.
 *
 * `meta` is optional content shown under the title (e.g. course details).
 */
function ConstraintWizard({
  flow,
  title,
  // Accepted for callers that still pass them; the header no longer shows them.
  category: _category,
  type: _type,
  handleClose,
  drawerData,
  constraint,
  meta,
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [furthestIndex, setFurthestIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const goTo = useCallback(
    (index) => {
      const bounded = Math.max(0, Math.min(flow.length - 1, index));
      setStepIndex((current) => {
        setDirection(bounded >= current ? 1 : -1);
        return bounded;
      });
      setFurthestIndex((furthest) => Math.max(furthest, bounded));
    },
    [flow.length],
  );

  const nextStep = useCallback(() => {
    setDirection(1);
    setStepIndex((current) => {
      const next = Math.min(flow.length - 1, current + 1);
      setFurthestIndex((furthest) => Math.max(furthest, next));
      return next;
    });
  }, [flow.length]);

  const previousStep = useCallback(() => {
    setDirection(-1);
    setStepIndex((current) => Math.max(0, current - 1));
  }, []);

  const currentEntry = flow[stepIndex];
  const CurrentComponent = currentEntry.component;
  const heading = constraint?.name ?? title;

  return (
    <div className="cw" role="document">
      <header className="cw-header font-size-sm p-2">
        <div className="cw-header__top">
          <div className="cw-header__titles">
            <h2 className="cw-title">{heading}</h2>
            {meta && <div className="cw-header__meta">{meta}</div>}
          </div>
          <Button variant="ghost" size="sm" icon="lucide:x" onClick={handleClose} aria-label={tr("Close")} />
        </div>

      </header>

      <ImportSteps
        ariaLabel={tr("Steps")}
        steps={flow.map((entry) => ({ step: entry.step, label: stepTitle(entry) }))}
        stepIndex={stepIndex}
        canJumpTo={(index) => index <= furthestIndex}
        navigate={goTo}
      />

      <AnimatePresence mode="wait" initial={false} custom={direction}>
        <motion.div
          key={currentEntry.step}
          className="cw-stage"
          custom={direction}
          initial={{ opacity: 0, x: direction * 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: direction * -12 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
        >
          <CurrentComponent
            handleClose={handleClose}
            currentStep={stepIndex + 1}
            fullStep={flow.length}
            nextStep={nextStep}
            previousStep={previousStep}
            handleNavigate={goTo}
            goToStep={(stepKey) =>
              goTo(flow.findIndex((entry) => entry.step === stepKey))
            }
            drawerData={drawerData}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

const stepTitle = (entry) => entry.title ?? entry.label ?? entry.lable ?? "";

export default ConstraintWizard;
