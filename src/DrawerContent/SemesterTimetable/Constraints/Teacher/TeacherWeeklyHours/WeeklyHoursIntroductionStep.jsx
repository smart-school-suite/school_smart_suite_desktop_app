import { Icon } from "@iconify/react";
import { Panel, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import HoursBar, { HoursLegend } from "./HoursBar";

function WeeklyHoursIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title="How many hours can a teacher teach in a week?"
      description="Set one maximum for every teacher. Any teacher can have their own."
      footer={<WizardFooter onNext={nextStep} nextLabel="Get started" />}
    >
      <Section label="Example" hint="An 18-hour maximum">
        <Panel className="d-flex flex-column gap-2">
          <HoursBar max={18} elsewhere={6} label="18 hours a week: 6 already taught elsewhere, 12 left for this timetable" />
          <HoursLegend />
        </Panel>
      </Section>

      <Section>
        <div className="d-flex flex-column gap-2">
          <span className="d-inline-flex align-items-center gap-2 cw-muted font-size-xs">
            <Icon icon="lucide:calendar-range" width={14} height={14} />
            Lessons in other semesters' timetables and joint courses count too.
          </span>
          <span className="d-inline-flex align-items-center gap-2 cw-muted font-size-xs">
            <Icon icon="lucide:sliders-horizontal" width={14} height={14} />
            Soft limit: a teacher who can't stay under it is flagged, never blocked.
          </span>
        </div>
      </Section>
    </WizardStep>
  );
}

export default WeeklyHoursIntroductionStep;
