import { Icon } from "@iconify/react";
import { NumberInput } from "../../../../components/FormComponents/InputComponents";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import {
  setPeriodDurationField,
  setPeriodDurationValidation,
} from "../../../../Slices/SemesterTimetable/semesterTimetableSlice";
import { numberSchema } from "../../../../utils/validation";
import { Fragment } from "react";
import T, { tr } from "../../../../i18n/T";
function PeriodDuration({ handleClose }) {
  const periodDurationState = useSelector(
    (state) =>
      state.semesterTimetable.hard_constraints.schedule_period_duration_minutes,
  );
  const dispatch = useDispatch();
  return (
    <>
      <div className="d-flex flex-column gap-3">
        <div className="d-flex flex-row align-items-center justify-content-between w-100">
          <span className="m-0"><T>Period Duration</T></span>
          <span
            className="m-0"
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div className="d-flex flex-column gap-2">
          <div>
            <label htmlFor="DailyFreePeriod" className="font-size-sm">
              <T>Duration</T>
            </label>
            <NumberInput
              placeholder={tr("Enter Period Duration Minutes")}
              value={periodDurationState.duration_minutes.value ?? null}
              onChange={(value) =>
                dispatch(
                  setPeriodDurationField({ field: "duration_minutes", value }),
                )
              }
              onValidationChange={(value) =>
                dispatch(
                  setPeriodDurationValidation({
                    field: "duration_minutes",
                    value,
                  }),
                )
              }
              validationSchema={numberSchema({
                required:true,
                min: 1,
                max: 1440,
                messages:{
                  required:tr("Period Duration is required"),
                  min:tr("Period Duration must be at least 1 minute"),
                  max:tr("Period Duration cannot exceed 1440 minutes (24 hours)")
                }
              })}
            />
          </div>
          <div className="d-flex flex-column gap-2">
            <label htmlFor="breakPeriodDaysException" className="font-size-sm">
              <T>Period Duration Exception (optional)</T>
            </label>
            {periodDurationState.day_exceptions.map((exception, index) => (
              <Fragment key={index}>
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <div className="w-25">
                    <span className="font-size-sm text-capitalize">{exception.day}</span>
                  </div>
                  <div className="w-75">
                    <NumberInput
                      placeholder={tr("Enter Period Duration Minutes")}
                      value={periodDurationState?.day_exceptions?.find((d) => d.day === exception.day)?.duration_minutes ?? ""}
                      onChange={(value) =>
                        dispatch(
                          setPeriodDurationField({
                            field: "day_exceptions",
                            value: {
                              day: exception.day,
                              duration_minutes: value,
                            },
                          }),
                        )
                      }
                      onValidationChange={(value) =>
                        dispatch(
                          setPeriodDurationValidation({
                            field: "day_exceptions",
                            value: {
                              day: exception.day,
                              duration_minutes: value,
                            },
                          }),
                        )
                      }
                      validationSchema={numberSchema({
                        optional: false,
                        min: 1,
                        max: 1440,
                      })}
                    />
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
export default PeriodDuration;
