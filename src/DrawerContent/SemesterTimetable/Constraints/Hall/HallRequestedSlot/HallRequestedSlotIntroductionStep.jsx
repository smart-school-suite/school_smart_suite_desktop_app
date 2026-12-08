import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import HallWindowPlayground from "./HallWindowPlayground";

/**
 * Overview: a week to play with, so what a hall time window does (and when
 * it can't apply) is seen rather than read.
 */
function HallRequestedSlotIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title="See what a time window does"
      footer={<WizardFooter onNext={nextStep} nextLabel="Get started" />}
    >
      <Section>
        <HallWindowPlayground />
      </Section>
    </WizardStep>
  );
}

export default HallRequestedSlotIntroductionStep;
