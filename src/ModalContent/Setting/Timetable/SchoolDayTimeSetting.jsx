import { useRef, useState } from "react";
import { timeValidationSchema } from "../../../utils/validation";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { TimeInput } from "../../../components/FormComponents/InputComponents";
import { useFormError } from "../../../hooks/form/useFormError";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
// Edits a 24-hour HH:MM time setting. The API also checks that the school
// day opens before it closes; that error is shown in the banner.
function SchoolDayTimeSetting({ handleClose = () => {}, rowData, title, label, hint }) {
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();

  const initialValue = rowData?.value ?? "";
  const [time, setTime] = useState(initialValue);
  const [isValid, setIsValid] = useState(Boolean(initialValue));
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const handleUpdate = async () => {
    setError(null);
    const valid = await inputRef.current?.triggerValidation();
    if (!valid || !isValid || !time) {
      setError(tr("Please enter a valid time in 24-hour HH:MM format, for example 08:00."));
      return;
    }
    if (time === initialValue) {
      setError(tr("You haven't made any changes yet. Enter a different time to update."));
      return;
    }
    clearFormError();
    updateSetting(
      { payload: { setting_id: rowData?.id, value: time } },
      { onError: handleServerError },
    );
  };

  return (
    <div className="w-100 d-flex flex-column h-100">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
        style={{ height: "6dvh", background: "var(--surface-hover, #f9f9f9)" }}
      >
        <div className="d-flex flex-row align-items-center justify-content-between">
          <span className="font-size-sm fw-semibold">{title}</span>
          <CloseButton onClick={handleClose} disabled={isPending} />
        </div>
      </div>
      <FormErrorBanner
        ref={errorBannerRef}
        error={formError}
        onDismiss={clearFormError}
        className="mx-2 mt-2 mb-0"
      />

      <div className="p-2 font-size-sm flex-grow-1 d-flex flex-column gap-2">
        {error && (
          <div className="bg-red-100 p-2 rounded-3 text-red-700">
            <p className="m-0">{error}</p>
          </div>
        )}
        <div className="d-flex flex-column gap-1">
          <label htmlFor="schoolDayTime" className="font-size-sm fw-medium">
            {label}
          </label>
          <TimeInput
            ref={inputRef}
            id="schoolDayTime"
            value={time}
            onChange={(value) => {
              setTime(value);
              setError(null);
            }}
            onValidationChange={setIsValid}
            validationSchema={timeValidationSchema({
              messages: {
                required: tr("{{label}} is required", { label }),
                format: tr("Use 24-hour HH:MM format, for example 08:00"),
              },
            })}
          />
          <span className="font-size-xs text-iron-500">
            {hint ?? tr("24-hour format. The school day must open before it closes.")}
          </span>
        </div>
      </div>

      <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
        <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100 h-100">
          <Button
            variant="secondary"
            className="w-50"
            onClick={handleClose}
            disabled={isPending}
          >
            <T>Cancel</T>
          </Button>
          <Button className="w-50" onClick={handleUpdate} loading={isPending}><T>Save Changes</T></Button>
        </div>
      </div>
    </div>
  );
}

export const SchoolDayStartSetting = (props) => (
  <SchoolDayTimeSetting {...props} title={tr("School Day Opening Time")} label={tr("Opening Time")} />
);

export const SchoolDayEndSetting = (props) => (
  <SchoolDayTimeSetting {...props} title={tr("School Day Closing Time")} label={tr("Closing Time")} />
);

// The exam day of the exam timetable defaults uses the same editor.
const examDayHint = () => tr("24-hour format. The exam day must start before it ends and hold at least one exam of the default length.");

export const ExamDayStartSetting = (props) => (
  <SchoolDayTimeSetting {...props} title={tr("Exam Day Start Time")} label={tr("Start Time")} hint={examDayHint()} />
);

export const ExamDayEndSetting = (props) => (
  <SchoolDayTimeSetting {...props} title={tr("Exam Day End Time")} label={tr("End Time")} hint={examDayHint()} />
);

export default SchoolDayTimeSetting;
