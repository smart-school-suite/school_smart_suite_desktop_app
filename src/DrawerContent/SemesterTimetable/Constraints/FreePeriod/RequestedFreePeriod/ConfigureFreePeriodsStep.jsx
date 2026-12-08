import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check } from "lucide-react";
import { DayTabs, EmptyState, Section, TabPanel, TimeSpan, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import {
  removeAllRequestedFreePeriodSlotsByDay,
  removeRequestedFreePeriodSlot,
  toggleRequestedFreePeriod,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLayoutFor } from "../../../../../utils/semesterTimetable/periodEstimates";
import { dayLabel, dayShortLabel, fromMinutes, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import Button from "../../../../../components/Buttons/Button";

/**
 * Free periods are picked, never typed: each day's periods are laid out from
 * the operating hours, that day's period length and its breaks, exactly as
 * generation will lay them out, so a picked period always fits the grid.
 */

const sameTime = (slot, start, end) => slot.start_time?.value === start && slot.end_time?.value === end;

/** The day's periods and breaks in time order, each with "HH:mm" times. */
const rowsFor = (layout) =>
  [
    ...layout.periods.map((item, index) => ({ kind: "period", number: index + 1, ...item })),
    ...layout.breaks.map((item) => ({ kind: "break", ...item })),
  ]
    .sort((a, b) => a.start - b.start)
    .map((item) => ({ ...item, startTime: fromMinutes(item.start), endTime: fromMinutes(item.end) }));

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
          nextLabel="Review free periods"
          nextDisabled={totalPicked === 0}
          hint="Pick at least one period"
        />
      }
    >
      {days.length === 0 ? (
        <EmptyState title="No days selected" text="Go back and choose the days that should include free periods." />
      ) : (
        <>
          <DayTabs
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
                title={`No periods on ${dayLabel(day)} yet`}
                text="Set the operating hours and period length first."
              />
            ) : (
              <Section
                label={picked ? `${picked} of ${layout.periods.length} free` : `Pick the periods to keep free`}
                action={
                  current.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon="lucide:rotate-ccw"
                      onClick={() => dispatch(removeAllRequestedFreePeriodSlotsByDay({ day }))}
                    >
                      Clear day
                    </Button>
                  )
                }
              >
                <ul className="cw-periods" role="list">
                  {rowsFor(layout).map((row) =>
                    row.kind === "break" ? (
                      <li key={`b-${row.start}`} className="cw-period cw-period--break">
                        <span className="cw-period__name">{row.name}</span>
                        <TimeSpan start={row.startTime} end={row.endTime} showDuration={false} />
                      </li>
                    ) : (
                      <PeriodRow
                        key={`p-${row.start}`}
                        row={row}
                        isFree={current.some((slot) => sameTime(slot, row.startTime, row.endTime))}
                        onToggle={() =>
                          dispatch(toggleRequestedFreePeriod({ day, start_time: row.startTime, end_time: row.endTime }))
                        }
                      />
                    ),
                  )}
                </ul>
              </Section>
            )}

            {stray.length > 0 && (
              <Section label="No longer match a period" hint="These would be skipped. Remove them or pick a period above.">
                <ul className="cw-periods" role="list">
                  {stray.map((slot) => (
                    <li key={slot.id} className="cw-period cw-period--stray">
                      <TimeSpan start={slot.start_time?.value} end={slot.end_time?.value} showDuration={false} emptyLabel="Time not set" />
                      <Button
                        variant="ghost"
                        size="sm"
                        danger
                        icon="lucide:x"
                        onClick={() => dispatch(removeRequestedFreePeriodSlot({ day, slotId: slot.id }))}
                        aria-label="Remove"
                        title="Remove"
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

function PeriodRow({ row, isFree, onToggle }) {
  return (
    <li>
      <button
        type="button"
        className={`cw-period cw-period--pick ${isFree ? "is-free" : ""}`}
        aria-pressed={isFree}
        onClick={onToggle}
      >
        <span className="cw-period__check" aria-hidden="true">
          {isFree && <Check size={12} strokeWidth={3} />}
        </span>
        <span className="cw-period__name">Period {row.number}</span>
        <TimeSpan start={row.startTime} end={row.endTime} showDuration={false} />
        {isFree && <span className="cw-period__tag">Free</span>}
      </button>
    </li>
  );
}

export default ConfigureFreePeriodsStep;
