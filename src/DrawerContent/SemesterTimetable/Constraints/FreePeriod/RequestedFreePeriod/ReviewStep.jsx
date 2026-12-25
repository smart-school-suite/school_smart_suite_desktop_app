import { useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { SegmentedTabs, EmptyState, Note, Section, TabPanel, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import DayTimeline from "../../../../../components/SemesterTimetable/ConstraintWizard/DayTimeline";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { dayLayoutFor } from "../../../../../utils/semesterTimetable/periodEstimates";
import { dayLabel, dayShortLabel, fromMinutes, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import Button from "../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../i18n/T";

const ALL = "all";

/**
 * Each day with free periods, laid out in full as it will be generated:
 * every other period is a class, breaks sit where they fall, and the free
 * periods show in place. "All" lists every such day; a day tab shows one.
 */
function ReviewStep({ handleClose, previousStep, goToStep }) {
  const hard = useSelector((state) => state.semesterTimetable.hard_constraints);
  const rF = useSelector((state) => state.semesterTimetable.soft_constraints.requested_free_periods);
  const [tab, setTab] = useState(ALL);

  const slotsFor = (day) => rF.slots.find((item) => item.day === day)?.slots ?? [];
  const isFreeOn = (day) => (period) =>
    slotsFor(day).some(
      (slot) => slot.start_time?.value === fromMinutes(period.start) && slot.end_time?.value === fromMinutes(period.end),
    );

  // Days that were selected and have at least one free period that fits.
  const layouts = Object.fromEntries(rF.days.map((day) => [day, dayLayoutFor(hard, day)]));
  const freeCount = (day) => layouts[day]?.periods.filter(isFreeOn(day)).length ?? 0;
  const days = sortDays(rF.days).filter((day) => freeCount(day) > 0);

  const placed = days.reduce((sum, day) => sum + freeCount(day), 0);
  const saved = rF.slots.reduce((sum, item) => sum + (item.slots?.length ?? 0), 0);
  const skipped = saved - placed;
  const active = tab === ALL || days.includes(tab) ? tab : ALL;
  const shown = active === ALL ? days : [active];

  const save = () => {
    handleClose();
    toast.custom(<ToastSuccess title={tr("Free periods saved")} description={tr("They will be applied the next time you generate.")} />);
  };

  return (
    <WizardStep
      footer={
        <WizardFooter onBack={previousStep} onNext={save} nextLabel={tr("Save free periods")} nextIcon="lucide:check" />
      }
    >
      {days.length === 0 ? (
        <EmptyState
          icon="lucide:calendar-x-2"
          title={tr("No free periods yet")}
          action={
            <Button variant="secondary" onClick={() => goToStep("CONFIGURE_FREE_PERIOD")}>
              <T>Pick free periods</T>
            </Button>
          }
        />
      ) : (
        <>
          <SegmentedTabs
            tabs={[
              { key: ALL, label: tr("All"), fullLabel: tr("All days"), count: placed },
              ...days.map((day) => ({ key: day, label: dayShortLabel(day), fullLabel: dayLabel(day), count: freeCount(day) })),
            ]}
            activeKey={active}
            onChange={setTab}
          />

          <TabPanel panelKey={active}>
            <Section
              label={tr("{{placed}} free {{value}} on {{daysCount}} {{value2}}", { placed, value: placed === 1 ? tr("period") : tr("periods"), daysCount: days.length, value2: days.length === 1 ? tr("day") : tr("days") })}
              action={
                <Button variant="ghost" size="sm" icon="lucide:pencil" onClick={() => goToStep("CONFIGURE_FREE_PERIOD")}>
                  <T>Change periods</T>
                </Button>
              }
            >
              {shown.map((day) => (
                <div key={day} className="cw-tl-group">
                  {active === ALL && <h3 className="cw-tl-group__title">{dayLabel(day)}</h3>}
                  <DayTimeline
                    layout={layouts[day]}
                    highlight={isFreeOn(day)}
                    highlightLabel={tr("Free")}
                    baseLabel={tr("Class")}
                    label={dayLabel(day)}
                  />
                </div>
              ))}
            </Section>
          </TabPanel>
        </>
      )}

      {skipped > 0 && (
        <Section>
          <Note icon="lucide:triangle-alert">
            {skipped} saved {skipped === 1 ? "time doesn't" : "times don't"} match a period and will be skipped.
          </Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default ReviewStep;
