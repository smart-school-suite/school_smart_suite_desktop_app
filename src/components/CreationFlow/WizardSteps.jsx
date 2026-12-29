import { createContext, useContext } from "react";
import ImportSteps from "../Import/ImportSteps";

/**
 * Shared state of a step-by-step drawer (create / edit-draft school event,
 * announcement): the steps, where the user is, and which steps they may jump to.
 *
 *   { steps, stepIndex, canJumpTo(index), navigate(index), isIncomplete(index) }
 */
export const WizardContext = createContext(null);

export const useWizard = () => useContext(WizardContext);

// The step line under the drawer header, the same one the import dialog uses.
export function WizardStepBar({ ariaLabel }) {
  const wizard = useWizard();
  if (!wizard) return null;
  return (
    <ImportSteps
      steps={wizard.steps}
      stepIndex={wizard.stepIndex}
      canJumpTo={wizard.canJumpTo}
      navigate={wizard.navigate}
      isIncomplete={wizard.isIncomplete}
      ariaLabel={ariaLabel}
      padding="px-2"
    />
  );
}

/** What the step is for, in one quiet line under its title. */
export function WizardStepIntro({ title, description, aside }) {
  return (
    <div className="d-flex flex-row align-items-start justify-content-between gap-2 px-2 pt-2 font-size-sm flex-shrink-0">
      <div className="d-flex flex-column overflow-hidden">
        <span className="fw-semibold">{title}</span>
        {description && <span className="font-size-xs text-iron-500">{description}</span>}
      </div>
      {aside}
    </div>
  );
}

/** Footer row: back / cancel on the left, the step's main action on the right. */
export function WizardStepFooter({ start, end }) {
  return (
    <div className="drawer-footer font-size-sm">
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 w-100 p-2 border-top">
        <div className="d-flex flex-row align-items-center gap-2">{start}</div>
        <div className="d-flex flex-row align-items-center gap-2">{end}</div>
      </div>
    </div>
  );
}
