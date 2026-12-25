import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check } from "lucide-react";

import { SegmentedTabs, EmptyState, Section, TabPanel, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import {
  removeAllRequestedFreePeriodSlotsByDay,
  removeRequestedFreePeriodSlot,
  toggleRequestedFreePeriod,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLayoutFor } from "../../../../../utils/semesterTimetable/periodEstimates";
import { dayLabel, dayShortLabel, formatTime, fromMinutes, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import Button from "../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../i18n/T";

/**
 * Free periods are picked, never typed: each day's periods are laid out from
 * the operating hours, that day's period length and its breaks, exactly as
 * generation will lay them out, so a picked period always fits the grid.
 */

const sameTime = (slot, start, end) => slot.start_time?.value === start && slot.end_time?.value === end;

/** The day's periods in time order, so their order says which comes first. */
const optionsFor = (layout) =>
  [...layout.periods]
    .sort((a, b) => a.start - b.start)
    .map((item) => ({ ...item, startTime: fromMinutes(item.start), endTime: fromMinutes(item.end) }));

/** 60 -> "1 hour", 45 -> "45 minutes", 90 -> "1 hour 30 minutes". */
const spellDuration = (minutes) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const parts = [];
  if (hours) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? "minute" : "minutes"}`);
  return parts.join(" ");
};

const rangeLabel = (start, end) => `${formatTime(start)} – ${formatTime(end)}`;

function ConfigureFreePeriodsStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const hard = useSelector((state) => state.semesterTimetable.hard_constraints);
  const rF = useSelector((state) => state.semesterTimetable.soft_constraints.requested_free_periods);
  const days = sortDays(rF.days);
  const [activeDay, setActiveDay] = useState(days[0] || "");
  const day = days.includes(activeDay) ? activeDay : days[0] || "";

  const slotsFor = (target) => rF.slots.find((item) => item.day === target)?.slots ?? [];
  const layouts = Object.fromEntries(days.map((item) => [item, dayLayoutFor(hard, item)]));

  // Saved free periods that are not one of the day's periods (set up before
  // periods were picked, or the hours changed since): generation would skip them.
  const strayFor = (target) => {
    const layout = layouts[target];
    return slotsFor(target).filter(
      (slot) =>
        !layout?.periods.some((period) => sameTime(slot, fromMinutes(period.start), fromMinutes(period.end))),
    );
  };
  const pickedFor = (target) => slotsFor(target).length - strayFor(target).length;
  const totalPicked = days.reduce((sum, item) => sum + pickedFor(item), 0);

  const layout = layouts[day];
  const current = slotsFor(day);
  const stray = strayFor(day);
  const picked = pickedFor(day);

  return (
    <WizardStep
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review free periods")}
          nextDisabled={totalPicked === 0}
          hint={tr("Pick at least one period")}
        />
      }
    >
      {days.length === 0 ? (
        <EmptyState title={tr("No days selected")} text={tr("Go back and choose the days that should include free periods.")} />
      ) : (
        <>
          <SegmentedTabs
            tabs={days.map((tabDay) => ({
              key: tabDay,
              label: dayShortLabel(tabDay),
              fullLabel: dayLabel(tabDay),
              count: pickedFor(tabDay),
            }))}
            activeKey={day}
            onChange={setActiveDay}
          />

          <TabPanel panelKey={day}>
            {!layout ? (
              <EmptyState
                icon="lucide:clock-alert"
                title={tr("No periods on {{dayLabel}} yet", { dayLabel: dayLabel(day) })}
                text={tr("Set the operating hours and period length first.")}
              />
            ) : (
              <Section
                label={picked ? `${picked} of ${layout.periods.length} free` : tr("Pick the periods to keep free")}
                action={
                  current.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon="lucide:rotate-ccw"
                      onClick={() => dispatch(removeAllRequestedFreePeriodSlotsByDay({ day }))}
                    >
                      <T>Clear day</T>
                    </Button>
                  )
                }
              >
                <ul className="cw-periods" role="list">
                  {optionsFor(layout).map((option) => (
                    <PeriodOption
                      key={option.start}
                      option={option}
                      isFree={current.some((slot) => sameTime(slot, option.startTime, option.endTime))}
                      onToggle={() =>
                        dispatch(toggleRequestedFreePeriod({ day, start_time: option.startTime, end_time: option.endTime }))
                      }
                    />
                  ))}
                </ul>
              </Section>
            )}

            {stray.length > 0 && (
              <Section label={tr("No longer match a period")} hint={tr("These would be skipped. Remove them or pick a period above.")}>
                <ul className="cw-periods" role="list">
                  {stray.map((slot) => (
                    <li key={slot.id} className="cw-period cw-period--stray">
                      <span className="cw-period__range">
                        {slot.start_time?.value && slot.end_time?.value
                          ? rangeLabel(slot.start_time.value, slot.end_time.value)
                          : tr("Time not set")}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        danger
                        icon="lucide:x"
                        onClick={() => dispatch(removeRequestedFreePeriodSlot({ day, slotId: slot.id }))}
                        aria-label={tr("Remove")}
                        title={tr("Remove")}
                      />
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </TabPanel>
        </>
      )}
    </WizardStep>
  );
}

/** One period: the whole card toggles it; a check marks it free. */
function PeriodOption({ option, isFree, onToggle }) {
  return (
    <li>
      <button
        type="button"
        className={`cw-period cw-period--pick ${isFree ? "is-free" : ""}`}
        aria-pressed={isFree}
        onClick={onToggle}
      >
        <span className="cw-period__text">
          <span className="cw-period__range">{rangeLabel(option.startTime, option.endTime)}</span>
          <span className="cw-period__length">{spellDuration(option.end - option.start)}</span>
        </span>
        {isFree && (
          <span className="cw-period__check" aria-hidden="true">
            <Check size={11} strokeWidth={3.5} />
          </span>
        )}
      </button>
    </li>
  );
}

export default ConfigureFreePeriodsStep;
