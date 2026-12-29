import {
  WizardContext,
  WizardStepBar,
  WizardStepFooter,
  WizardStepIntro,
} from "../../../components/CreationFlow/WizardSteps";
import { tr } from "../../../i18n/T";

/** The create / edit-draft event drawer uses the shared wizard parts. */
export const EventWizardContext = WizardContext;
export const EventStepIntro = WizardStepIntro;
export const EventStepFooter = WizardStepFooter;

export function EventWizardStepBar() {
  return <WizardStepBar ariaLabel={tr("Event steps")} />;
}
