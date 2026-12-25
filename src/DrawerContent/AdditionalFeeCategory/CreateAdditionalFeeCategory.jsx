import { useRef, useState } from "react";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import {
  TextInput,
} from "../../components/FormComponents/InputComponents";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import { useCreateAdditionalFeeCategory } from "../../hooks/additionalFee/useCreateAdditionalFeeCategory";
import { useFormError } from "../../hooks/form/useFormError";
import T, { tr } from "../../i18n/T";
import { allFieldsValid } from "../../utils/functions";
function CreateAdditionalFeeCategory({ handleClose }) {
  const titleRef = useRef();
  const descriptionRef = useRef();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
  });
  const [isValid, setIsValid] = useState({
    title: "",
    description: "",
  });
  
  const handleInputChange = (field, value, stateFn) => {
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handlePrevalidation = async () => {
    const title = await titleRef.current.triggerValidation();
    const description = await descriptionRef.current.triggerValidation();
    return {
      title,
      description,
    };
  };
  const { mutate: createCategory, isPending } =
    useCreateAdditionalFeeCategory(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Additional Fee Category"));
  const handleCreateCategory = () => {
    const prevalidation = handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (!allFieldsValid(isValid)) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    clearFormError();
    createCategory(formData, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content px-2 pt-3">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3">
          <div>
            <label htmlFor="categoryTitle" className="font-size-sm">
              <T>Category Name</T>
            </label>
            <TextInput
              onChange={(value) =>
                handleInputChange("title", value, setFormData)
              }
              onValidationChange={(value) =>
                handleInputChange("title", value, setIsValid)
              }
              validationSchema={titleSchema({
                min: 3,
                max: 100,
                required: true,
                messages: {
                  min: tr("Category Name Must Be Atleast 3 Characters Long"),
                  max: tr("Category Name Must Not Exceed 100 Characters"),
                  required: tr("Category Name Required"),
                },
              })}
              placeholder={"e.g Student Id Card"}
              value={formData.title}
              ref={titleRef}
            />
          </div>
          <div>
            <label htmlFor="description" className="font-size-sm">
              <T>Description</T>
            </label>
            <RichTextEditor
              onChange={(value) =>
                handleInputChange("description", value, setFormData)
              }
              validationSchema={textareaSchema({
                min: 10,
                max: 500,
                required: true,
                messages: {
                  min: tr("Description Must Be Atleast 10 Characters Long"),
                  max: tr("Description Must Not Exceed 500 Characters"),
                  required: tr("Description Required"),
                },
              })}
              onValidationChange={(value) =>
                handleInputChange("description", value, setIsValid)
              }
              placeholder={tr("Enter Category Description")}
              value={formData.description}
              ref={descriptionRef}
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
            <Button onClick={() => handleCreateCategory()} loading={isPending}><T>Create Category</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateAdditionalFeeCategory;
