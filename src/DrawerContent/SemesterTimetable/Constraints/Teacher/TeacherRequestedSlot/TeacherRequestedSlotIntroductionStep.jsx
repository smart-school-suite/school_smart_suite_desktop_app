import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import TeacherWindowPlayground from "./TeacherWindowPlayground";

/**
 * Overview: a week to play with, so what a teacher time window does (and
 * when it can't apply) is seen rather than read.
 */
function TeacherRequestedSlotIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title="See what a time window does"
      footer={<WizardFooter onNext={nextStep} nextLabel="Get started" />}
    >
      <Section>
        <TeacherWindowPlayground />
      </Section>
    </WizardStep>
  );
}

export default TeacherRequestedSlotIntroductionStep;
