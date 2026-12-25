import { useState } from "react";
import { numberSchema } from "../../../utils/validation";
import { NumberInput } from "../../../components/FormComponents/InputComponents";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function DefaultDueDaysSetting({ handleClose, rowData }) {
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const [days, setDays] = useState(rowData?.value ?? null);
  const [isValid, setIsValid] = useState(true);
  const [error, setError] = useState(null);

  const handleUpdate = () => {
    setError(null);

    if (isValid === false) {
      setError(tr("Please fix the validation errors before updating."));
      return;
    }
    if (days === rowData?.value) {
      setError(
        tr("The new value is the same as the current value. No changes to update."),
      );
      return;
    }

    clearFormError();
    updateSetting({
      payload: {
        setting_id: rowData.id,
        value: days,
      },
    }, { onError: handleServerError });
  };

  return (
    <>
      <div className="w-100">
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="font-size-sm fw-semibold"><T>Default Due Period</T></span>
            </div>
            <CloseButton onClick={handleClose} disabled={isPending} />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mx-2 mt-2 mb-0"
        />

        <div className="p-2 font-size-sm">
          {error && (
            <div className="bg-red-100 p-2 rounded-3 text-red-700 mb-4">
              <p className="m-0">{error}</p>
            </div>
          )}

          <div className="d-flex flex-column">
            <span className="mb-1"><T>Days from billing to the due date</T></span>
            <NumberInput
              placeholder={tr("E.g. 10")}
              onChange={(value) => {
                setDays(value);
                if (error) setError(null);
              }}
              onValidationChange={(value) => setIsValid(value)}
              value={days}
              validationSchema={numberSchema({
                min: 0,
                max: 365,
                required: true,
                integerOnly: true,
                messages: {
                  min: tr("The due period cannot be negative."),
                  max: tr("The due period cannot be more than 365 days."),
                },
              })}
              step="1"
              optional={true}
              disabled={isPending}
            />
            <span className="font-size-xs text-iron-500 mt-1">
              <T>An additional fee billed without a due date is due this many days after it is billed. Use 0 for the same day.</T>
            </span>
          </div>
        </div>

        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button
              variant="secondary"
              className="w-50"
              onClick={handleClose}
              disabled={isPending}
            >
              <T>Cancel</T>
            </Button>
            <Button className="w-50" onClick={handleUpdate} loading={isPending}><T>Yes Update</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default DefaultDueDaysSetting;