import { Icon } from "@iconify/react";
import { Panel, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import HoursBar, { HoursLegend } from "./HoursBar";
import T, { tr } from "../../../../../i18n/T";

export function HoursIntroductionStep({ config, nextStep }) {
  const { max, elsewhere } = config.example;
  return (
    <WizardStep
      title={config.intro.title}
      description={tr("Set one maximum for every teacher. Any teacher can have their own.")}
      footer={<WizardFooter onNext={nextStep} nextLabel="Get started" />}
    >
      <Section label={tr("Example")} hint={`A ${max}-hour maximum ${config.per}`}>
        <Panel className="d-flex flex-column gap-2">
          <HoursBar
            max={max}
            elsewhere={elsewhere}
            label={`${max} hours ${config.per}: ${elsewhere} already taught elsewhere, ${max - elsewhere} left for this timetable`}
          />
          <HoursLegend />
        </Panel>
      </Section>

      <Section>
        <div className="d-flex flex-column gap-2">
          <span className="d-inline-flex align-items-center gap-2 cw-muted font-size-xs">
            <Icon icon="lucide:calendar-range" width={14} height={14} />
            {config.intro.elsewhere}
          </span>
          <span className="d-inline-flex align-items-center gap-2 cw-muted font-size-xs">
            <Icon icon="lucide:sliders-horizontal" width={14} height={14} />
            <T>Soft limit: a teacher who can't stay under it is flagged, never blocked.</T>
          </span>
        </div>
      </Section>
    </WizardStep>
  );
}

export default HoursIntroductionStep;
