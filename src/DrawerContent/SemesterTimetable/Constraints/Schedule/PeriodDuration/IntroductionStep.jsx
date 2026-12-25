import {
  Outline,
  Panel,
  PointList,
  Section,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { tr } from "../../../../../i18n/T";

function IntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("How long is a teaching period?")}
      description={tr("Period duration sets the length of every teaching slot. The timetable generator uses it to divide each school day into periods.")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section label={tr("Why it matters")}>
        <Panel>
          <PointList
            items={[
              {
                title: tr("Controls lesson length"),
                text: tr("Each class session gets exactly this much teaching time."),
              },
              {
                title: tr("Shapes the timetable grid"),
                text: tr("Longer periods mean fewer periods fit in a day, and shorter periods mean more."),
              },
              {
                title: tr("Works per day"),
                text: tr("Days can use a different duration when your policy needs it."),
              },
            ]}
          />
        </Panel>
      </Section>

      <Section label={tr("What you will set up")}>
        <Outline
          items={[
            {
              title: tr("Default duration"),
              text: tr("The period length used on a normal day."),
            },
            {
              title: tr("Custom duration days"),
              text: tr("Days with longer or shorter periods, such as practical days."),
            },
            {
              title: tr("Review"),
              text: tr("Check the period length for every day of the week."),
            },
          ]}
        />
      </Section>
    </WizardStep>
  );
}

export default IntroductionStep;
