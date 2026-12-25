import { Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import TeacherWindowPlayground from "./TeacherWindowPlayground";
import { tr } from "../../../../../i18n/T";

/**
 * Overview: a week to play with, so what a teacher time window does (and
 * when it can't apply) is seen rather than read.
 */
function TeacherRequestedSlotIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("See what a time window does")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section>
        <TeacherWindowPlayground />
      </Section>
    </WizardStep>
  );
}

export default TeacherRequestedSlotIntroductionStep;
