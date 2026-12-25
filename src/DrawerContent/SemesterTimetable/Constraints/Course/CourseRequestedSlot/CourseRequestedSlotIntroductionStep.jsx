import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import CourseSlotPlayground from "./CourseSlotPlayground";
import { tr } from "../../../../../i18n/T";

/**
 * Overview: a week to play with, so what a course time slot does (and when
 * it can't apply) is seen rather than read.
 */
function CourseRequestedSlotIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("See what a time slot does")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section>
        <CourseSlotPlayground />
      </Section>
    </WizardStep>
  );
}

export default CourseRequestedSlotIntroductionStep;
