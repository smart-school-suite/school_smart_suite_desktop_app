import { Icon } from "@iconify/react";
import { Panel, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { CellLegend, PeriodCells } from "./PeriodCells";
import T, { tr } from "../../../../../i18n/T";

// An eight-period day with 4–6 classes: the picture that explains the limits.
const SAMPLE = { periods: 8, min_periods: 4, max_periods: 6 };

function IntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("How many classes in a day?")}
      description={tr("Set the fewest and most classes per day. Any day can have its own.")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section label={tr("Example")} hint={tr("An 8-period day with 4–6 classes")}>
        <Panel className="d-flex flex-column gap-2">
          <PeriodCells {...SAMPLE} label="8 periods: at least 4 classes, up to 6, the last 2 left free" />
          <CellLegend min={SAMPLE.min_periods} max={SAMPLE.max_periods} />
        </Panel>
      </Section>

      <Section>
        <span className="d-inline-flex align-items-center gap-2 cw-muted font-size-xs">
          <Icon icon="lucide:sliders-horizontal" width={14} height={14} />
          <T>Soft limit: a day that can't meet it is flagged, never blocked.</T>
        </span>
      </Section>
    </WizardStep>
  );
}

export default IntroductionStep;
