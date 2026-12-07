import { TextInput } from "../../components/FormComponents/InputComponents";
import { useActivateStudentAccount } from "../../hooks/activationCode/useActivateStudentAccount";
import { useRef, useState } from "react";
import { allFieldsValid } from "../../utils/functions";
import { activationCodeSchema } from "../../ComponentConfig/YupValidationSchema";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
function ActivateStudentAccount({ rowData, handleClose }) {
  const codeRef = useRef();
  const { mutate: activateAccount, isPending } =
    useActivateStudentAccount(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Failed To Activate Student Account");
  const [formData, setFormData] = useState({
    activation_code: "",
    student_id: rowData?.id || "",
  });
  const [isValid, setIsValid] = useState({
    activation_code: null,
  });
  const handlePrevalidation = async () => {
    const activationCode = await codeRef.current.triggerValidation();
    return {
      activationCode,
    };
  };

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };

  const handleActivateAccount = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError("Invalid Code", "Your Code Seems to be Invalid, please check and try again");
      return;
    }

    if (!allFieldsValid(isValid)) {
      setClientError("Invalid Code", "Your Code Seems to be Invalid, please check and try again");
      return;
    }
    clearFormError();
    activateAccount(formData, { onError: handleServerError });
  };
  return (
    <>
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
        style={{ height: "6dvh", background: "#f9f9f9" }}
      >
        <div className="d-flex flex-row align-items-center justify-content-between">
          <div>
            <span className="font-size-sm fw-semibold">
              Activate Student Account
            </span>
          </div>
          <CloseButton onClick={() => handleClose()} />
        </div>
      </div>
      <FormErrorBanner
        ref={errorBannerRef}
        error={formError}
        onDismiss={clearFormError}
        className="mx-2 mt-2 mb-0"
      />
      <div className="d-flex flex-column gap-2 px-2 pt-4">
        <div>
          <span className="font-size-sm fw-medium">Activation Code</span>
          <TextInput
            placeholder={"XXX-XXXXXXXX"}
            onChange={(value) =>
              handleStateChange("activation_code", value, setFormData)
            }
            onValidationChange={(value) =>
              handleStateChange("activation_code", value, setIsValid)
            }
            validationSchema={activationCodeSchema({
              required: true,
            })}
            ref={codeRef}
            value={formData.activation_code}
          />
        </div>
      </div>
        <div className="mt-4 border-top p-2">
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button
              block
              onClick={() => {
                handleActivateAccount();
              }}
              loading={isPending}
            >
              Activate Account
            </Button>
          </div>
        </div>
    </>
  );
}
export default ActivateStudentAccount;
