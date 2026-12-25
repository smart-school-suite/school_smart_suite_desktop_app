import {
  Note,
  Outline,
  Panel,
  PointList,
  Section,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import T, { tr } from "../../../../../i18n/T";

function IntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("When can classes take place?")}
      description={tr("The operational period is the window in which your institution is open for teaching. The timetable generator never places a class outside it.")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section label={tr("How it works")}>
        <Panel>
          <PointList
            items={[
              tr("Classes are only scheduled on the days and between the hours you set here."),
              tr("Any time outside these hours is treated as unavailable."),
              tr("Days can have their own hours when they do not follow the normal schedule."),
            ]}
          />
        </Panel>
      </Section>

      <Section>
        <Note icon="lucide:lightbulb">
          <strong><T>Example:</T></strong> an institution open 8:00 AM – 5:00 PM will
          never have a class before 8:00 AM or after 5:00 PM.
        </Note>
      </Section>

      <Section label={tr("What you will set up")}>
        <Outline
          items={[
            {
              title: tr("Operating hours"),
              text: tr("The opening and closing time used on a typical day."),
            },
            {
              title: tr("Operating days"),
              text: tr("The days of the week classes can be scheduled."),
            },
            {
              title: tr("Exceptions"),
              text: tr("Days that open later, close earlier, or both."),
            },
          ]}
        />
      </Section>
    </WizardStep>
  );
}

export default IntroductionStep;
