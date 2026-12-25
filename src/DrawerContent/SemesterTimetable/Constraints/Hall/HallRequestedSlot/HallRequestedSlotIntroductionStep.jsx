import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import HallWindowPlayground from "./HallWindowPlayground";
import { tr } from "../../../../../i18n/T";

/**
 * Overview: a week to play with, so what a hall time window does (and when
 * it can't apply) is seen rather than read.
 */
function HallRequestedSlotIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("See what a time window does")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section>
        <HallWindowPlayground />
      </Section>
    </WizardStep>
  );
}

export default HallRequestedSlotIntroductionStep;
