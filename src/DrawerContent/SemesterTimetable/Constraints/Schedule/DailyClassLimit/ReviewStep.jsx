import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { DayList, DayRow, Note, Section, Stats, WizardFooter, WizardStep } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import { setDailyClassLimitsEnabled } from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { formatLimits, isValidLimit, limitsForDay, useSchoolDays } from "./dailyClassLimits";
import Button from "../../../../../components/Buttons/Button";
function ReviewStep({ handleClose, previousStep, goToStep }) {
  const dispatch = useDispatch();
  const { days, periods, limits } = useSchoolDays();
  const rows = days.map((day) => ({ day, ...limitsForDay(limits, day), periods: periods[day] }));
  const shortDays = rows.filter((row) => row.periods !== null && row.periods < row.min_periods);
  const valid = isValidLimit(limits) && (limits.day_exceptions ?? []).every(isValidLimit);

  const save = () => {
    dispatch(setDailyClassLimitsEnabled(true));
    handleClose();
    toast.custom(
      <ToastSuccess title="Configuration Successful" description="Classes per day will be applied the next time you generate." />,
    );
  };

  const turnOff = () => {
    dispatch(setDailyClassLimitsEnabled(false));
    handleClose();
  };

  return (
    <WizardStep
      title="Review classes per day"
      description="Check the fewest and most classes for each day before saving."
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel="Save class limits"
          nextIcon="lucide:check"
          nextDisabled={!valid}
          hint="Every limit needs the fewest not above the most"
        />
      }
    >
      <Section label="Summary">
        <Stats
          items={[
            { label: "Default", value: `${limits.min_periods ?? "—"}–${limits.max_periods ?? "—"}`, unit: "classes" },
            { label: "Different days", value: (limits.day_exceptions ?? []).length },
            { label: "Days short", value: shortDays.length },
          ]}
        />
      </Section>

      <Section
        label="Week"
        action={
          <Button
            variant="link"
            icon="lucide:pencil"
            onClick={() => goToStep("CUSTOM_CLASS_LIMIT_DAYS")}
          >
            Edit days
          </Button>
        }
      >
        <DayList>
          {rows.map((row) => {
            const short = row.periods !== null && row.periods < row.min_periods;
            const trimmed = row.periods !== null && row.periods > row.max_periods ? row.periods - row.max_periods : 0;
            return (
              <DayRow
                key={row.day}
                day={row.day}
                badge={
                  short ? (
                    <Badge variant={BADGE_VARIANT.DANGER}>Too few periods</Badge>
                  ) : row.isCustom ? (
                    <Badge variant={BADGE_VARIANT.WARNING}>Custom</Badge>
                  ) : (
                    <Badge variant={BADGE_VARIANT.NEUTRAL}>Default</Badge>
                  )
                }
              >
                <span className="d-inline-flex align-items-baseline gap-2">
<span className="fw-medium">{formatLimits(row)}</span>
                  {row.periods !== null && (
                    <span className="cw-muted">
                      · {row.periods} periods{trimmed > 0 && `, last ${trimmed} left free`}
                    </span>
                  )}
                </span>
              </DayRow>
            );
          })}
        </DayList>
      </Section>

      {shortDays.length > 0 && (
        <Section>
          <Note icon="lucide:triangle-alert">
            {shortDays.length === 1 ? "One day has" : `${shortDays.length} days have`} fewer periods than its
            fewest classes. The timetable is still generated and the day is flagged with a suggestion.
          </Note>
        </Section>
      )}

      {limits.enabled && (
        <Section>
          <Button variant="ghost" size="sm" icon="lucide:power" onClick={turnOff}>
            Stop limiting classes per day
          </Button>
        </Section>
      )}
    </WizardStep>
  );
}

export default ReviewStep;
