import { useDispatch, useSelector } from "react-redux";
import { timeRangeSchema } from "../../../../../utils/validation";
import { TimeRangeInput } from "../../../../../components/FormComponents/InputComponents";
import { DayPicker, EmptyState, Note, Section, TimeField, TimeSpan, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import {
  addAdditionalBreak,
  removeAdditionalBreak,
  updateAdditionalBreak,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { breaksForDay, layoutDay } from "../../../../../utils/semesterTimetable/periodLayout";
import {
  dayLabel,
  formatDuration,
  fromMinutes,
  isCompleteTime,
  isValidRange,
  resolveScheduleDays,
  sortDays,
  toMinutes,
} from "../../../../../utils/semesterTimetable/timeUtils";

import Button from "../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../i18n/T";
/**
 * More breaks the same day (a morning break, lunch, an afternoon break...).
 * Each break keeps its clock time; periods are laid out around every break,
 * and the preview shows the result for a day.
 */
function AdditionalBreaksStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const breakPeriod = useSelector((state) => state.semesterTimetable.hard_constraints.break_period);
  const operationalPeriod = useSelector((state) => state.semesterTimetable.hard_constraints.operational_period);
  const durationMinutes = useSelector(
    (state) => state.semesterTimetable.hard_constraints.schedule_period_duration_minutes?.duration_minutes,
  );
  const breaks = breakPeriod.additional_breaks ?? [];
  const scheduleDays = resolveScheduleDays(operationalPeriod.operational_days);
  const allValid = breaks.every((item) => isValidRange(item.start_time, item.end_time));

  const update = (id, patch) => dispatch(updateAdditionalBreak({ id, patch }));

  return (
    <WizardStep
      title={tr("More breaks")}
      description={tr("Add any other breaks in the school day, such as a morning break or lunch. Each break keeps its time; lessons are placed around every break.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review break policy")}
          nextDisabled={!allValid}
          hint={tr("Each break needs a valid start and end time")}
        />
      }
    >
      <Section
        label={tr("Other breaks")}
        hint={breaks.length ? `${breaks.length} added` : tr("Optional — skip if the school has only one break")}
      >
        {breaks.length === 0 ? (
          <EmptyState
            icon="lucide:coffee"
            title={tr("No other breaks")}
            text={tr("Only the default break is used. Add another if the day has a morning break, lunch or an afternoon break.")}
          />
        ) : (
          breaks.map((item, index) => (
            <div className="cw-slot" key={item.id}>
              <div className="cw-slot__head">
                <span className="cw-slot__title">
                  <input
                    type="text"
                    className="form-control form-control-sm font-size-sm"
                    style={{ maxWidth: "14rem", fontWeight: 500 }}
                    placeholder={tr("Break {{value}} name (e.g. Lunch)", { value: index + 2 })}
                    value={item.name ?? ""}
                    maxLength={60}
                    onChange={(event) => update(item.id, { name: event.target.value })}
                    aria-label={tr("Break name")}
                  />
                  <TimeSpan start={item.start_time} end={item.end_time} emptyLabel={tr("Time not set")} />
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  danger
                  icon="lucide:x"
                  onClick={() => dispatch(removeAdditionalBreak({ id: item.id }))}
                  aria-label={`Remove ${item.name || "this break"}`}
                  title={`Remove ${item.name || "this break"}`}
                />
              </div>
              <TimeField>
                <TimeRangeInput
                  startValue={item.start_time ?? ""}
                  endValue={item.end_time ?? ""}
                  onStartTimeChange={(value) => isCompleteTime(value) && update(item.id, { start_time: value })}
                  onEndTimeChange={(value) => isCompleteTime(value) && update(item.id, { end_time: value })}
                  validationSchema={timeRangeSchema({ optional: false })}
                />
              </TimeField>
              <div className="d-flex flex-column gap-1">
                <span className="cw-muted font-size-xs">
                  {item.days?.length ? tr("Only on {{sortDays}}", { sortDays: sortDays(item.days).map(dayLabel).join(", ") }) : tr("Every school day — pick days to limit it")}
                </span>
                <DayPicker
                  selected={item.days ?? []}
                  available={scheduleDays}
                  onToggle={(day, isSelected) =>
                    update(item.id, {
                      days: isSelected ? (item.days ?? []).filter((value) => value !== day) : [...(item.days ?? []), day],
                    })
                  }
                />
              </div>
            </div>
          ))
        )}
        <div>
          <Button
            variant="link"
            icon="lucide:plus"
            onClick={() => dispatch(addAdditionalBreak({}))}
          >
            <T>Add a break</T>
          </Button>
        </div>
      </Section>

      <DayPreview breakPeriod={breakPeriod} operationalPeriod={operationalPeriod} durationMinutes={durationMinutes} days={scheduleDays} />
    </WizardStep>
  );
}

/** How the first school day is laid out with every break, as generation will do it. */
function DayPreview({ breakPeriod, operationalPeriod, durationMinutes, days }) {
  const day = days[0];
  const exception = (operationalPeriod.day_exceptions ?? []).find((item) => item.day === day);
  const source = exception ?? operationalPeriod;
  const open = toMinutes(source.start_time?.value);
  const close = toMinutes(source.end_time?.value);
  const duration = Number(durationMinutes);

  if (!day || open === null || close === null || !(duration > 0)) {
    return (
      <Section label={tr("Preview")}>
        <Note><T>Set the operating hours and the period duration to preview the day.</T></Note>
      </Section>
    );
  }

  const layout = layoutDay(open, close, duration, breaksForDay(breakPeriod, day));
  const items = [
    ...layout.periods.map((item) => ({ ...item, kind: "period" })),
    ...layout.breaks.map((item) => ({ ...item, kind: "break" })),
    ...layout.idle.map((item) => ({ ...item, kind: "idle" })),
  ].sort((a, b) => a.start - b.start);
  const idleMinutes = layout.idle.reduce((sum, item) => sum + item.end - item.start, 0);

  return (
    <Section label={`Preview · ${dayLabel(day)}`} hint={tr("{{periodsCount}} periods of {{formatDuration}}", { periodsCount: layout.periods.length, formatDuration: formatDuration(duration) })}>
      <div className="d-flex flex-row flex-wrap gap-1">
        {items.map((item) => (
          <span
            key={`${item.kind}-${item.start}`}
            className={`rounded-2 px-2 py-1 font-size-xs ${
              item.kind === "break" ? "bg-old-lace-50 text-old-lace-700" : item.kind === "idle" ? "bg-iron-50 text-iron-400" : "bg-primary-50 text-primary-700"
            }`}
            style={{ fontWeight: 500 }}
            title={item.kind === "idle" ? tr("Too short for a full period, left free") : undefined}
          >
            {item.kind === "break" ? `${item.name} ` : item.kind === "idle" ? tr("Free ") : ""}
            {fromMinutes(item.start)}–{fromMinutes(item.end)}
          </span>
        ))}
      </div>
      <Note>
        Breaks keep their time and the next lesson starts as soon as a break ends.
        {idleMinutes > 0 && tr(" {{formatDuration}} too short for a full period is left free.", { formatDuration: formatDuration(idleMinutes) })}
      </Note>
    </Section>
  );
}

export default AdditionalBreaksStep;
