import { useRef, useState } from "react";
import {
  nameSchema,
  textareaSchema,
} from "../../utils/validation";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import {
  TextInput,
} from "../../components/FormComponents/InputComponents";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import { useFormError } from "../../hooks/form/useFormError";
import { useCreateStudentBatch } from "../../hooks/studentBatch/useCreateBatch";
import { allFieldsValid } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateBatch({ handleClose }) {
  const batchTitleRef = useRef();
  const batchDescriptionRef = useRef();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [isValid, setIsValid] = useState({
    name: "",
    description: "",
  });
  const { mutate: createBatch, isPending } = useCreateStudentBatch(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Batch"));
  const handlePrevalidation = async () => {
    const batchTitle = await batchTitleRef.current.triggerValidation();
    const batchDescription =
      await batchDescriptionRef.current.triggerValidation();
    return {
      batchTitle,
      batchDescription,
    };
  };
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    if (!allFieldsValid(isValid)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    clearFormError();
    createBatch(formData, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content ps-2 pt-3">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-2">
          <div>
            <label htmlFor="batchTitle" className="font-size-sm">
              <T>Student Batch Title</T>
            </label>
            <TextInput
              onChange={(value) =>
                handleStateChange("name", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("name", value, setIsValid)
              }
              validationSchema={nameSchema({
                min: 3,
                max: 100,
                required: true,
                messages: {
                  min: tr("Batch Title Must Be Atleast 3 Characters Long"),
                  max: tr("Batch Title Must Not Exceed 100 Characters"),
                  required: tr("Batch Title Required"),
                  // same wording as the server's LetterName rule
                  noNumbers: tr("The batch name cannot contain numbers."),
                  invalid: tr("The batch name can only contain letters, spaces, apostrophes and hyphens."),
                },
              })}
              placeholder={tr("e.g. Pioneers")}
              value={formData.name}
              ref={batchTitleRef}
            />
          </div>
          <div>
            <label htmlFor="batchDescription" className="font-size-sm">
              <T>Batch Description</T>
            </label>
            <RichTextEditor
              onChange={(value) =>
                handleStateChange("description", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("description", value, setIsValid)
              }
              validationSchema={textareaSchema({
                min: 10,
                max: 1000,
                required: true,
                messages: {
                  required: tr("Batch Description Required"),
                  min: tr("Batch Description Must Be Atleast 10 Characters Long"),
                  max: tr("Batch Description Must Not Exceed 1000 Characters"),
                },
              })}
              value={formData.description}
              placeholder={
                formData.name === null
                  ? tr("Enter A short description of student batch")
                  : tr("Enter A Short Description of {{name}}", { name: formData.name })
              }
              ref={batchDescriptionRef}
            />
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              <T>Cancel</T>
            </Button>
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Create Batch</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateBatch;
