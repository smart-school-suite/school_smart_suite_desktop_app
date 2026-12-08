import {
  PointList,
  SampleDay,
  Section,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";

const WITHOUT_FREE = [
  { time: "08:00", label: "Mathematics" },
  { time: "09:00", label: "English" },
  { time: "10:00", label: "Chemistry" },
  { time: "11:00", label: "Biology" },
];

const WITH_FREE = [
  { time: "08:00", label: "Mathematics" },
  { time: "09:00", label: "English" },
  { time: "10:00", label: "Free period", highlight: true },
  { time: "11:00", label: "Biology" },
];

/**
 * Shows the effect in one picture and only what people would not guess.
 * The steps themselves are in the step bar, so they are not listed again.
 */
function IntroductionStep({ nextStep }) {
  return (
    <WizardStep footer={<WizardFooter onNext={nextStep} nextLabel="Get started" />}>
      <Section>
        <div className="cw-samples">
          <SampleDay caption="Before" rows={WITHOUT_FREE} />
          <SampleDay caption="With a free period at 10:00" rows={WITH_FREE} />
        </div>
      </Section>

      <Section label="Good to know">
        <PointList
          items={[
            "A free period has to match one of the day's periods, such as 10:00 – 11:00.",
            "If it clashes with a break, a joint course or a requested lesson, it is skipped and shown in Problems & solutions.",
          ]}
        />
      </Section>
    </WizardStep>
  );
}

export default IntroductionStep;
