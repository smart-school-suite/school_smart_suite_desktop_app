import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import { useDispatch } from "react-redux";
import { DayPicker, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import {
  addDailyClassLimitDay,
  removeDailyClassLimitDay,
  setDailyClassLimitDay,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { dayLabel, sortDays } from "../../../../../utils/semesterTimetable/timeUtils";
import ClassCountInput from "./ClassCountInput";
import { formatLimits, isValidLimit, useSchoolDays } from "./dailyClassLimits";
import Button from "../../../../../components/Buttons/Button";
function CustomLimitDaysStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const { days, periods, limits } = useSchoolDays();
  const exceptions = limits.day_exceptions ?? [];
  const selectedDays = exceptions.map((item) => item.day);
  const ordered = sortDays(selectedDays).map((day) => exceptions.find((item) => item.day === day));
  const allValid = exceptions.every(isValidLimit);

  return (
    <WizardStep
      title="Days with different limits"
      description="Pick the days that need their own limits, such as a short Friday, then set the fewest and most classes for each."
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel="Review limits"
          nextDisabled={!allValid}
          hint="Each day needs both limits, the fewest not above the most"
        />
      }
    >
      <Section label="Default limits">
        <div className="cw-panel cw-panel--subtle d-flex align-items-center justify-content-between">
<span className="fw-medium">{formatLimits(limits)}</span>
          <span className="cw-muted">Used by every day you leave unselected</span>
        </div>
      </Section>

      <Section
        label="Days with their own limits"
        hint={selectedDays.length ? `${selectedDays.length} selected` : "Optional — leave empty to use the default every day"}
      >
        <DayPicker
          selected={selectedDays}
          available={days}
          onToggle={(day, isSelected) =>
            dispatch(isSelected ? removeDailyClassLimitDay({ day }) : addDailyClassLimitDay({ day }))
          }
        />
      </Section>

      {ordered.length > 0 && (
        <Section label="Limits per day">
          {ordered.map((item) => {
            const available = periods[item.day];
            return (
              <div className="cw-slot pb-3" key={item.day}>
                <div className="cw-slot__head">
                  <span className="cw-slot__title">
                    {dayLabel(item.day)}
                    {isValidLimit(item) ? (
<Badge variant={BADGE_VARIANT.PRIMARY}>{formatLimits(item)}</Badge>
                    ) : (
                      <Badge variant={BADGE_VARIANT.NEUTRAL}>Not set</Badge>
                    )}
                    {available !== null && available !== undefined && (
                      <span className="cw-muted font-size-xs">{available} periods that day</span>
                    )}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    danger
                    icon="lucide:x"
                    onClick={() => dispatch(removeDailyClassLimitDay({ day: item.day }))}
                    aria-label={`Remove ${dayLabel(item.day)}`}
                    title={`Remove ${dayLabel(item.day)}`}
                  />
                </div>
                <div className="d-flex flex-row flex-wrap gap-4">
                  <ClassCountInput
                    size="sm"
                    label="Fewest"
                    value={item.min_periods}
                    max={Number.isInteger(item.max_periods) ? item.max_periods : 20}
                    onChange={(value) => dispatch(setDailyClassLimitDay({ day: item.day, min_periods: value }))}
                  />
                  <ClassCountInput
                    size="sm"
                    label="Most"
                    value={item.max_periods}
                    min={Number.isInteger(item.min_periods) ? item.min_periods : 0}
                    onChange={(value) => dispatch(setDailyClassLimitDay({ day: item.day, max_periods: value }))}
                  />
                </div>
              </div>
            );
          })}
        </Section>
      )}
    </WizardStep>
  );
}

export default CustomLimitDaysStep;
