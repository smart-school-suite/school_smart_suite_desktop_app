import { useUpdateResitExam } from "../../hooks/resitExam/useUpdateResitExam";
import {
  DateRangeInput,
  NumberInput,
} from "../../components/FormComponents/InputComponents";
import { useState } from "react";
import {
  dateRangeValidationSchema,
  numberSchema,
} from "../../utils/validation";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateResitExam({ drawerData, handleClose }) {
  const { id: examId } = drawerData;
  const [isValid, setIsValid] = useState({
    start_date: null,
    end_date: null,
    max_score: null,
  });
  const [formData, setFormData] = useState({
    start_date: drawerData?.start_date ?? "",
    end_date: drawerData?.end_date ?? "",
    max_score: drawerData?.max_score ?? "",
  });
  const { mutate: updateExam, isPending } = useUpdateResitExam(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Resit Exam"));
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleExamUpdate = async () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    const cleanedFormData = Object.fromEntries(
      Object.entries(formData).filter(
        ([_, value]) => value !== "" && value !== null && value !== undefined,
      ),
    );

    clearFormError();
    updateExam({ resitExamId: examId, updateData: cleanedFormData }, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content px-2 pt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <DateRangeInput
          validationSchema={dateRangeValidationSchema({
            futureOnly: true,
            optional: true,
          })}
          onStartDateChange={(value) =>
            handleStateChange("start_date", value, setFormData)
          }
          onEndDateChange={(value) =>
            handleStateChange("end_date", value, setFormData)
          }
          onStartDateValidationChange={(value) =>
            handleStateChange("start_date", value, setIsValid)
          }
          onEndDateValidationChange={(value) =>
            handleStateChange("end_date", value, setIsValid)
          }
          startValue={formData.start_date}
          endValue={formData.end_date}
        />
        <div>
          <label htmlFor="weightedMark" className="font-size-sm">
            <T>Exam Score</T>
          </label>
          <NumberInput
            onChange={(value) =>
              handleStateChange("max_score", value, setFormData)
            }
            value={formData.max_score}
            onValidationChange={(value) =>
              handleStateChange("max_score", value, setIsValid)
            }
            step={"0.01"}
            placeholder={"e.g 100"}
            validationSchema={numberSchema({
              required: false,
              min: 1,
              max: 500,
              messages: {
                min: tr("Exam Score must be greater than 0"),
                max: tr("Exam Score must be less than 500"),
              },
            })}
          />
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              <T>Cancel</T>
            </Button>
            <Button onClick={() => handleExamUpdate()} loading={isPending}><T>Update Resit Exam</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default UpdateResitExam;
