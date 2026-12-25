import { useState } from "react";
import { useSelector } from "react-redux";
import { numberSchema } from "../../../utils/validation";
import { NumberInput } from "../../../components/FormComponents/InputComponents";
import { useUpdateSetting } from "../../../hooks/schoolBranchSetting/useUpdateSetting";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function GeneralGraduationFeeSetting({ handleClose, rowData }) {
  const { mutate: updateSetting, isPending } = useUpdateSetting(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError();
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency ?? "",
  );

  const [graduationFee, setGraduationFee] = useState(rowData?.value ?? null);
  const [isValid, setIsValid] = useState(true);
  const [error, setError] = useState(null);

  const handleUpdate = () => {
    setError(null);

    if (isValid === false) {
      setError(tr("Please fix the input error before saving."));
      return;
    }

    if (
      graduationFee === null ||
      graduationFee === undefined ||
      String(graduationFee).trim() === ""
    ) {
      setError(tr("Please enter a graduation fee amount."));
      return;
    }

    const isUnchanged = String(graduationFee) === String(rowData?.value ?? "");

    if (isUnchanged) {
      setError(
        tr("You haven't made any changes yet. Please enter a new amount to update."),
      );
      return;
    }

    clearFormError();
    updateSetting({
      payload: {
        setting_id: rowData?.id,
        value: Number(graduationFee),
      },
    }, { onError: handleServerError });
  };

  return (
    <>
      <div className="w-100 d-flex flex-column h-100">
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="font-size-sm fw-semibold">
                <T>General Graduation Fee</T>
              </span>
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

        <div className="p-2 font-size-sm flex-grow-1">
          {error && (
            <div className="bg-red-100 p-2 rounded-3 text-red-700 mb-3">
              <p className="m-0">{error}</p>
            </div>
          )}

          <div className="d-flex flex-column gap-1">
            <span className="fw-medium"><T>Graduation Fee</T></span>
            <NumberInput
              placeholder={tr("E.g. 5000, 10000, 25000")}
              onChange={(value) => {
                setGraduationFee(value);
                if (error) setError(null);
              }}
              onValidationChange={(valid) => setIsValid(valid)}
              value={graduationFee ?? ""}
              validationSchema={numberSchema({
                min: 1,
                max: 1000000,
                required: true,
                integerOnly: false,
                messages: {
                  required: tr("Please enter a graduation fee amount."),
                  min: tr("Minimum graduation fee allowed is 1 {{currency}}", { currency }),
                  max: tr("Maximum graduation fee allowed is 1,000,000 {{currency}}", { currency }),
                },
              })}
              step="0.1"
              disabled={isPending}
            />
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
    </>
  );
}

export default GeneralGraduationFeeSetting;
