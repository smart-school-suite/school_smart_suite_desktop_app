import { Note, Outline, Panel, PointList, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";

function IntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title="How many classes in a day?"
      description="Set the fewest and the most classes the timetable should give each school day, with different limits for the days that need them."
      footer={<WizardFooter onNext={nextStep} nextLabel="Get started" />}
    >
      <Section label="How it works">
        <Panel>
          <PointList
            items={[
              {
                title: "Most classes",
                text: "A day never gets more classes than this. The last periods of the day are left free instead.",
              },
              {
                title: "Fewest classes",
                text: "The generator fills the day up to this number when a teacher and a hall are free.",
              },
              {
                title: "Different days",
                text: "A short Friday or a long Monday can have its own limits.",
              },
            ]}
          />
        </Panel>
      </Section>

      <Section>
        <Note icon="lucide:sliders-horizontal">
          This is a soft constraint: the timetable is still generated when a day cannot meet it. The day is flagged
          with the reason and a suggestion to fix it.
        </Note>
      </Section>

      <Section label="What you will set up">
        <Outline
          items={[
            { title: "Default limits", text: "The fewest and most classes on a normal day." },
            { title: "Different days", text: "Days with their own limits." },
            { title: "Review", text: "Check the limits of every day against the periods it has." },
          ]}
        />
      </Section>
    </WizardStep>
  );
}

export default IntroductionStep;
