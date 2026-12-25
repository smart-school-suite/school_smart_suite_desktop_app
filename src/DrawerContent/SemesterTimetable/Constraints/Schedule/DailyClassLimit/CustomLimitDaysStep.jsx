import { useDispatch } from "react-redux";
import { DayList, DayPicker, DayRow, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import {
  addDailyClassLimitDay,
  removeDailyClassLimitDay,
  setDailyClassLimitDay,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLabel } from "../../../../../utils/semesterTimetable/timeUtils";
import ClassCountInput from "./ClassCountInput";
import { formatLimits, isValidLimit, useSchoolDays } from "./dailyClassLimits";
import { anyShort, CellLegend, FitTag, PeriodCells } from "./PeriodCells";
import Button from "../../../../../components/Buttons/Button";
import { tr } from "../../../../../i18n/T";

function CustomLimitDaysStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { days, limits, rows } = useSchoolDays();
  const exceptions = limits.day_exceptions ?? [];
  const selectedDays = exceptions.map((item) => item.day);
  // In week order, from the rows.
  const ownRows = rows.filter((row) => row.isCustom);
  const allValid = exceptions.every(isValidLimit);

  return (
    <WizardStep
      title={tr("Days with different limits")}
      description={tr("Optional. Pick a day, like a short Friday, to give it its own limits.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review limits")}
          nextDisabled={!allValid}
          hint={tr("Each day needs both limits, the fewest not above the most")}
        />
      }
    >
      <Section label={tr("Days")} hint={tr("Other days keep {{formatLimits}}", { formatLimits: formatLimits(limits) })}>
        <DayPicker
          selected={selectedDays}
          available={days}
          onToggle={(day, isSelected) =>
            dispatch(isSelected ? removeDailyClassLimitDay({ day }) : addDailyClassLimitDay({ day }))
          }
        />
      </Section>

      {ownRows.length > 0 && (
        <Section label={tr("Their limits")} action={<CellLegend short={anyShort(ownRows)} />}>
          <DayList>
            {ownRows.map((row) => (
              <DayRow
                key={row.day}
                day={row.day}
                badge={<FitTag row={row} />}
                actions={
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="lucide:x"
                    onClick={() => dispatch(removeDailyClassLimitDay({ day: row.day }))}
                    aria-label={`Remove ${dayLabel(row.day)}`}
                    title={`Remove ${dayLabel(row.day)}`}
                  />
                }
              >
                <span className="d-flex flex-row flex-wrap align-items-center gap-3">
                  <span className="d-inline-flex align-items-center gap-2">
                    <ClassCountInput
                      compact
                      size="sm"
                      label={tr("Fewest classes on {{dayLabel}}", { dayLabel: dayLabel(row.day) })}
                      value={row.min_periods}
                      max={Number.isInteger(row.max_periods) ? row.max_periods : 20}
                      onChange={(value) => dispatch(setDailyClassLimitDay({ day: row.day, min_periods: value }))}
                    />
                    <span className="cw-muted font-size-xs">to</span>
                    <ClassCountInput
                      compact
                      size="sm"
                      label={tr("Most classes on {{dayLabel}}", { dayLabel: dayLabel(row.day) })}
                      value={row.max_periods}
                      min={Number.isInteger(row.min_periods) ? row.min_periods : 0}
                      onChange={(value) => dispatch(setDailyClassLimitDay({ day: row.day, max_periods: value }))}
                    />
                  </span>
                  {row.periods !== null && (
                    <PeriodCells {...row} label={tr("{{periods}} periods on {{dayLabel}}", { periods: row.periods, dayLabel: dayLabel(row.day) })} />
                  )}
                </span>
              </DayRow>
            ))}
          </DayList>
        </Section>
      )}
    </WizardStep>
  );
}

export default CustomLimitDaysStep;
