import { Icon } from "@iconify/react";
import { Panel, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import FrequencyCells, { FrequencyLegend } from "./FrequencyCells";
import T, { tr } from "../../../../../i18n/T";

function FrequencyIntroductionStep({ nextStep }) {
  return (
    <WizardStep
      title={tr("How often can a course come up in a day?")}
      description={tr("Set the most periods any course gets in one day. Any course can have its own.")}
      footer={<WizardFooter onNext={nextStep} nextLabel={tr("Get started")} />}
    >
      <Section label={tr("Example")} hint={tr("At most 2 periods a day")}>
        <Panel className="d-flex flex-column gap-2">
          <FrequencyCells max={2} periods={8} label={tr("An 8-period day: the course gets at most 2, the other 6 go to other courses")} />
          <FrequencyLegend />
        </Panel>
      </Section>

      <Section>
        <div className="d-flex flex-column gap-2">
          <span className="d-inline-flex align-items-center gap-2 cw-muted font-size-xs">
            <Icon icon="lucide:layers" width={14} height={14} />
            <T>Each period counts, so a double lesson is two. Joint course periods count too.</T>
          </span>
          <span className="d-inline-flex align-items-center gap-2 cw-muted font-size-xs">
            <Icon icon="lucide:sliders-horizontal" width={14} height={14} />
            <T>Soft limit: a day that can't meet it is flagged, never blocked.</T>
          </span>
        </div>
      </Section>
    </WizardStep>
  );
}

export default FrequencyIntroductionStep;
