import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import { useDispatch, useSelector } from "react-redux";
import { DayPicker, Section, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import {
  addCustomPeriodDurationDays,
  removeCustomPeriodDurationDays,
  setCustomPeriodDuration,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  dayLabel,
  resolveScheduleDays,
  sortDays,
} from "../../../../../utils/semesterTimetable/timeUtils";
import PeriodOptions from "./PeriodOptions";
import Button from "../../../../../components/Buttons/Button";
import T, { tr } from "../../../../../i18n/T";
function CustomDurationDaysStep({ nextStep, previousStep }) {
  const dispatch = useDispatch();
  const pDState = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.schedule_period_duration_minutes,
  );
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const customDays = pDState.day_exceptions;
  const pD = pDState.duration_minutes;
  const scheduleDays = resolveScheduleDays(operationalPeriod.operational_days);
  const selectedDays = customDays.map((item) => item.day);
  const orderedCustomDays = sortDays(selectedDays).map((day) =>
    customDays.find((item) => item.day === day),
  );
  const allChosen = customDays.every((item) => item.duration_minutes);

  const toggleDay = (day, isSelected) =>
    dispatch(
      isSelected
        ? removeCustomPeriodDurationDays({ day })
        : addCustomPeriodDurationDays({ day }),
    );

  return (
    <WizardStep
      title={tr("Custom duration days")}
      description={tr("Pick the days that use a different period length, then choose the length for each one.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review duration policy")}
          nextDisabled={!allChosen}
          hint={tr("Choose a length for every selected day")}
        />
      }
    >
      <Section label={tr("Default duration")}>
        <div className="cw-panel cw-panel--subtle d-flex align-items-center justify-content-between">
          <span className="fw-medium">{pD} minutes</span>
          <span className="cw-muted"><T>Used by every day you leave unselected</T></span>
        </div>
      </Section>

      <Section
        label={tr("Days with a different length")}
        hint={
          selectedDays.length
            ? `${selectedDays.length} selected`
            : tr("Optional — leave empty to keep the default everywhere")
        }
      >
        <DayPicker
          selected={selectedDays}
          available={scheduleDays}
          onToggle={toggleDay}
        />
      </Section>

      {orderedCustomDays.length > 0 && (
        <Section label={tr("Period length per day")}>
          {orderedCustomDays.map((customDay) => (
            <div className="cw-slot pb-3" key={customDay.day}>
              <div className="cw-slot__head">
                <span className="cw-slot__title">
                  {dayLabel(customDay.day)}
                  {customDay.duration_minutes ? (
                    <Badge variant={BADGE_VARIANT.PRIMARY}>{customDay.duration_minutes} min</Badge>
                  ) : (
                    <Badge variant={BADGE_VARIANT.NEUTRAL}><T>Not chosen</T></Badge>
                  )}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  danger
                  icon="lucide:x"
                  onClick={() =>
                    dispatch(removeCustomPeriodDurationDays({ day: customDay.day }))
                  }
                  aria-label={`Remove ${dayLabel(customDay.day)}`}
                  title={`Remove ${dayLabel(customDay.day)}`}
                />
              </div>
              <PeriodOptions
                compact
                value={customDay.duration_minutes}
                onSelect={(minutes) =>
                  dispatch(
                    setCustomPeriodDuration({
                      value: minutes,
                      day: customDay.day,
                    }),
                  )
                }
              />
            </div>
          ))}
        </Section>
      )}
    </WizardStep>
  );
}

export default CustomDurationDaysStep;
