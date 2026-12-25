import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { timeRangeSchema } from "../../../../../utils/validation";
import { TimeRangeInput } from "../../../../../components/FormComponents/InputComponents";
import {
  Section,
  Segmented,
  Stats,
  TimeField,
  TimeSpan,
  WizardFooter,
  WizardStep,
} from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import ToastSuccess from "../../../../../components/Toast/ToastSuccess";
import {
  addCustomBreakDays,
  addNoBreakPeriodDays,
  removeCustomBreakDays,
  removeNoBreakPeriodDays,
  setCustomBreakPeriod,
  setCustomBreakPeriodValidation,
} from "../../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  dayLabel,
  isValidRange,
  resolveScheduleDays,
  sortDays,
} from "../../../../../utils/semesterTimetable/timeUtils";
import T, { tr } from "../../../../../i18n/T";

const MODES = [
  { value: "default", get label() { return tr("Default"); } },
  { value: "custom", get label() { return tr("Custom"); } },
  { value: "none", get label() { return tr("No break"); } },
];

const dayUnit = (count) => (count === 1 ? "day" : "days");

function ReviewStep({ handleClose, previousStep }) {
  const dispatch = useDispatch();
  const breakPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.break_period,
  );
  const operationalPeriod = useSelector(
    (state) => state.semesterTimetable.hard_constraints.operational_period,
  );
  const noBreakDays = breakPeriod.no_break_exceptions;
  const customBreaks = breakPeriod.day_exceptions;
  const days = resolveScheduleDays(operationalPeriod.operational_days);
  const defaultStart = breakPeriod.start_time.value;
  const defaultEnd = breakPeriod.end_time.value;

  const modeFor = (day) => {
    if (customBreaks.some((item) => item.day === day)) return "custom";
    if (noBreakDays.includes(day)) return "none";
    return "default";
  };

  const changeMode = (day, nextMode) => {
    const currentMode = modeFor(day);
    if (currentMode === "custom") dispatch(removeCustomBreakDays({ day }));
    if (currentMode === "none") dispatch(removeNoBreakPeriodDays({ day }));

    if (nextMode === "none") dispatch(addNoBreakPeriodDays({ day }));
    if (nextMode === "custom") {
      dispatch(addCustomBreakDays({ day }));
      // Start from the default break so only the difference needs typing.
      if (defaultStart) {
        dispatch(
          setCustomBreakPeriod({ field: "start_time", value: defaultStart, day }),
        );
      }
      if (defaultEnd) {
        dispatch(
          setCustomBreakPeriod({ field: "end_time", value: defaultEnd, day }),
        );
      }
    }
  };

  const counts = days.reduce(
    (acc, day) => ({ ...acc, [modeFor(day)]: acc[modeFor(day)] + 1 }),
    { default: 0, custom: 0, none: 0 },
  );
  const allCustomValid = customBreaks.every((item) =>
    isValidRange(item.start_time.value, item.end_time.value),
  );

  const save = () => {
    handleClose();
    toast.custom(
      <ToastSuccess
        title={tr("Configuration Successful")}
        description={tr("Configuration has been successfully completed.")}
      />,
    );
  };

  return (
    <WizardStep
      title={tr("Review break policy")}
      description={tr("Confirm the break for each day. You can still switch any day between the default break, a custom time, or no break.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={save}
          nextLabel={tr("Save break policy")}
          nextIcon="lucide:check"
          nextDisabled={!allCustomValid || !(breakPeriod.additional_breaks ?? []).every((item) => isValidRange(item.start_time, item.end_time))}
          hint={tr("Fix the custom break times first")}
        />
      }
    >
      <Section label={tr("Summary")}>
        <Stats
          items={[
            { label: tr("Default break"), value: counts.default, unit: dayUnit(counts.default) },
            { label: tr("Custom break"), value: counts.custom, unit: dayUnit(counts.custom) },
            { label: tr("No break"), value: counts.none, unit: dayUnit(counts.none) },
          ]}
        />
      </Section>

      <Section label={tr("Break by day")}>
        <ul className="cw-daylist">
          {days.map((day) => {
            const mode = modeFor(day);
            const customBreak = customBreaks.find((item) => item.day === day);
            return (
              <li
                key={day}
                className={`cw-dayrow ${mode === "none" ? "is-muted" : ""}`}
              >
                <span className="cw-dayrow__day">{dayLabel(day)}</span>
                <span className="cw-dayrow__value">
                  {mode === "none" ? (
                    <span className="cw-muted"><T>No break</T></span>
                  ) : mode === "custom" ? (
                    <TimeSpan
                      start={customBreak.start_time.value}
                      end={customBreak.end_time.value}
                      emptyLabel={tr("Time not set")}
                    />
                  ) : (
                    <TimeSpan start={defaultStart} end={defaultEnd} />
                  )}
                </span>
                <span className="cw-dayrow__meta">
                  <Segmented
                    label={tr("Break for {{dayLabel}}", { dayLabel: dayLabel(day) })}
                    value={mode}
                    options={MODES}
                    onChange={(nextMode) => changeMode(day, nextMode)}
                  />
                </span>
                {mode === "custom" && (
                  <div className="cw-dayrow__extra">
                    <TimeField>
                      <TimeRangeInput
                        key={`${day}-custom`}
                        startValue={customBreak.start_time.value ?? ""}
                        endValue={customBreak.end_time.value ?? ""}
                        onStartTimeChange={(value) =>
                          dispatch(
                            setCustomBreakPeriod({
                              field: "start_time",
                              value,
                              day,
                            }),
                          )
                        }
                        onEndTimeChange={(value) =>
                          dispatch(
                            setCustomBreakPeriod({
                              field: "end_time",
                              value,
                              day,
                            }),
                          )
                        }
                        validationSchema={timeRangeSchema({ optional: false })}
                        onStartTimeValidationChange={(value) =>
                          dispatch(
                            setCustomBreakPeriodValidation({
                              field: "start_time",
                              value,
                              day,
                            }),
                          )
                        }
                        onEndTimeValidationChange={(value) =>
                          dispatch(
                            setCustomBreakPeriodValidation({
                              field: "end_time",
                              value,
                              day,
                            }),
                          )
                        }
                      />
                    </TimeField>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Section>

      {(breakPeriod.additional_breaks ?? []).length > 0 && (
        <Section label={tr("More breaks")} hint={tr("Not on days without a break")}>
          <ul className="cw-daylist">
            {breakPeriod.additional_breaks.map((item, index) => (
              <li key={item.id} className="cw-dayrow">
                <span className="cw-dayrow__day">{item.name || `Break ${index + 2}`}</span>
                <span className="cw-dayrow__value d-flex align-items-center gap-2">
                  <TimeSpan start={item.start_time} end={item.end_time} emptyLabel={tr("Time not set")} />
                  <span className="cw-muted font-size-xs">
                    {item.days?.length ? sortDays(item.days).map(dayLabel).join(", ") : tr("Every day")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </WizardStep>
  );
}

export default ReviewStep;
