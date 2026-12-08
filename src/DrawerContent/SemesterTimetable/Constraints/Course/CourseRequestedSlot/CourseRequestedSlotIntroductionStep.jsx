import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import CourseSlotPlayground from "./CourseSlotPlayground";

/**
 * Overview: a week to play with, so what a course time slot does (and when
 * it can't apply) is seen rather than read.
 */
function CourseRequestedSlotIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title="See what a time slot does"
      footer={<WizardFooter onNext={nextStep} nextLabel="Get started" />}
    >
      <Section>
        <CourseSlotPlayground />
      </Section>
    </WizardStep>
  );
}

export default CourseRequestedSlotIntroductionStep;
