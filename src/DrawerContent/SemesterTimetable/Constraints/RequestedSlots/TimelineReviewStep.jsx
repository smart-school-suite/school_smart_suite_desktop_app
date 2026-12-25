import { useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import Button from "../../../../components/Buttons/Button";
import DayTimeline from "../../../../components/SemesterTimetable/ConstraintWizard/DayTimeline";
import { EmptyState, Note, SegmentedTabs, Section, TabPanel, WizardFooter, WizardStep } from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../components/Toast/ToastSuccess";
import { dayLayoutFor } from "../../../../utils/semesterTimetable/periodEstimates";
import { allRequests, requestEntryOf, requestsForDay, timeOf } from "../../../../utils/semesterTimetable/requestedSlots";
import { dayLabel, dayShortLabel, fromMinutes, sortDays } from "../../../../utils/semesterTimetable/timeUtils";
import T, { tr } from "../../../../i18n/T";

const ALL = "all";

const sameTime = (slot, start, end) => timeOf(slot.start_time) === start && timeOf(slot.end_time) === end;

/**
 * Each day with requests, laid out in full as it will be generated: a
 * request shows its subject's name (a teacher or a course) in its period,
 * requested free periods show as free, breaks sit where they fall and every
 * other period is a class. "All" lists every such day; a day tab shows one.
 *
 *   <TimelineReviewStep config field="course_id" nameOf={{ [id]: name }}
 *     noun={{ one: "course", many: "courses" }} builderStep savedTitle ... />
 *
 * `labelOf(request)`, when given, names a request in its period instead of `nameOf`.
 */
export function TimelineReviewStep({ config, field, nameOf, labelOf, noun, builderStep, savedTitle, handleClose, previousStep, goToStep }) {
  const { soft_constraints: soft, hard_constraints: hard } = useSelector((state) => state.semesterTimetable);
  const entry = requestEntryOf(soft, config.key);
  const [tab, setTab] = useState(ALL);
  const BUILDER = builderStep;
  const unit = config.noun;
  const cap = (text) => text[0].toUpperCase() + text.slice(1);

  const layouts = Object.fromEntries(entry.days.map((day) => [day, dayLayoutFor(hard, day)]));
  const freeOn = (day) => soft.requested_free_periods?.slots?.find((item) => item.day === day)?.slots ?? [];

  // Windows that line up with one of the day's periods; anything else is skipped.
  const placedOn = (day) => {
    const periods = layouts[day]?.periods ?? [];
    return requestsForDay(entry, day).filter(
      (request) =>
        request[field] &&
        periods.some((period) => sameTime(request, fromMinutes(period.start), fromMinutes(period.end))),
    );
  };
  const days = sortDays(entry.days).filter((day) => placedOn(day).length > 0);
  const placed = days.reduce((sum, day) => sum + placedOn(day).length, 0);
  const skipped = allRequests(entry).length - placed;
  const subjectCount = new Set(days.flatMap((day) => placedOn(day).map((request) => String(request[field])))).size;

  const active = tab === ALL || days.includes(tab) ? tab : ALL;
  const shown = active === ALL ? days : [active];

  const subjectAt = (day) => (period) => {
    const start = fromMinutes(period.start);
    const end = fromMinutes(period.end);
    const request = placedOn(day).find((item) => sameTime(item, start, end));
    if (!request) return false;
    return labelOf ? labelOf(request) : (nameOf[String(request[field])] ?? cap(noun.one));
  };
  const freeAt = (day) => (period) =>
    freeOn(day).some((slot) => sameTime(slot, fromMinutes(period.start), fromMinutes(period.end))) ? "Free" : null;

  const save = () => {
    handleClose();
    toast.custom(<ToastSuccess title={savedTitle} description={tr("They will be applied the next time you generate.")} />);
  };

  return (
    <WizardStep
      footer={<WizardFooter onBack={previousStep} onNext={save} nextLabel={`Save ${unit.many}`} nextIcon="lucide:check" />}
    >
      {days.length === 0 ? (
        <EmptyState
          icon="lucide:calendar-x-2"
          title={tr("No {{many}} yet", { many: unit.many })}
          action={
            <Button variant="secondary" onClick={() => goToStep(BUILDER)}>
              <T>Pick periods</T>
            </Button>
          }
        />
      ) : (
        <>
          <SegmentedTabs
            tabs={[
              { key: ALL, label: tr("All"), fullLabel: tr("All days"), count: placed },
              ...days.map((day) => ({ key: day, label: dayShortLabel(day), fullLabel: dayLabel(day), count: placedOn(day).length })),
            ]}
            activeKey={active}
            onChange={setTab}
          />

          <TabPanel panelKey={active}>
            <Section
              label={`${placed} ${placed === 1 ? unit.one : unit.many} for ${subjectCount} ${subjectCount === 1 ? noun.one : noun.many}`}
              action={
                <Button variant="ghost" size="sm" icon="lucide:pencil" onClick={() => goToStep(BUILDER)}>
                  Change {unit.many}
                </Button>
              }
            >
              {shown.map((day) => (
                <div key={day} className="cw-tl-group">
                  {active === ALL && <h3 className="cw-tl-group__title">{dayLabel(day)}</h3>}
                  <DayTimeline
                    layout={layouts[day]}
                    highlight={subjectAt(day)}
                    muted={freeAt(day)}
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
            {skipped} saved {skipped === 1 ? `${unit.one} doesn't` : `${unit.many} don't`} match a period and will be skipped.
          </Note>
        </Section>
      )}
    </WizardStep>
  );
}

export default TimelineReviewStep;
