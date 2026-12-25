import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import FreePeriodPlayground from "./FreePeriodPlayground";
import { tr } from "../../../../../i18n/T";

/**
 * Overview: a week to play with, so the effect of a free period (and when
 * one cannot apply) is seen rather than read. The steps are in the step bar.
 */
function IntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("See what a free period does")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section>
        <FreePeriodPlayground />
      </Section>
    </WizardStep>
  );
}

export default IntroductionStep;
