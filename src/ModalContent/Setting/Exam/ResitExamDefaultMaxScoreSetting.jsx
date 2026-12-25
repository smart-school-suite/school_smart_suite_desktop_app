import { useState } from "react";
import { numberSchema } from "../../../utils/validation";
import { NumberInput } from "../../../components/FormComponents/InputComponents";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function ResitExamDefaultMaxScoreSetting({ handleClose, rowData }) {
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const [maxScore, setMaxScore] = useState(rowData?.value ?? null);
  const [isValid, setIsValid] = useState(true);
  const [error, setError] = useState(null);

  const handleUpdate = () => {
    setError(null);

    if (isValid === false) {
      setError(tr("Please check your input—something doesn't look quite right."));
      return;
    }
    if (maxScore === rowData?.value) {
      setError(
        tr("This is already the current value. Try entering a new one to update."),
      );
      return;
    }

    clearFormError();
    updateSetting({
      payload: {
        setting_id: rowData.id,
        value: maxScore,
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
              <span className="font-size-sm fw-semibold"><T>Resit Exam Default Max Score</T></span>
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
            <span className="mb-1"><T>Resit Exam Default Max Score</T></span>
            <NumberInput
              placeholder={tr("E.g. 50, 70, 100")}
              onChange={(value) => {
                setMaxScore(value);
                if (error) setError(null);
              }}
              onValidationChange={(value) => setIsValid(value)}
              value={maxScore}
              validationSchema={numberSchema({
                min: 0,
                max: 100,
                required: false,
                integerOnly: false,
                messages: {
                  min: tr("Please enter a score of 0 or higher."),
                  max: tr("Scores cannot be higher than 100."),
                },
              })}
              step="0.1"
              optional={true}
              disabled={isPending}
            />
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

export default ResitExamDefaultMaxScoreSetting;