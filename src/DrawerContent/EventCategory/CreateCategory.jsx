import { useRef, useState } from "react";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import {
  TextInput,
} from "../../components/FormComponents/InputComponents";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import { useCreateEventCategory } from "../../hooks/eventCategory/useCreateEventCategory";
import { useFormError } from "../../hooks/form/useFormError";
import { allFieldsValid } from "../../utils/functions";
import {
  textareaSchema,
  titleSchema
} from "../../utils/validation";
import T, { tr } from "../../i18n/T";
function CreateCategory({ handleClose }) {
  const { mutate: createCategory, isPending } =
    useCreateEventCategory(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Category"));
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [isValid, setIsValid] = useState({
    name: null,
    description: null,
  });
  const nameRef = useRef();
  const descriptionRef = useRef();
  const handlePrevalidation = async () => {
    const name = await nameRef.current.triggerValidation();
    const description = await descriptionRef.current.triggerValidation();
    return {
      name,
      description,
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
    createCategory(formData, { onError: handleServerError });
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
            <label htmlFor="categoryName" className="font-size-sm">
              <T>Category Name</T>
            </label>
            <TextInput
              onChange={(value) =>
                handleStateChange("name", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("name", value, setIsValid)
              }
              validationSchema={titleSchema({
                min: 3,
                max: 150,
                required: true,
                messages: {
                  min: tr("Category Name Must Be Atleast 3 Characters Long"),
                  max: tr("Category Name Must Not Exceed 150 Characters"),
                  required: tr("Category Name Required"),
                },
              })}
              value={formData.name}
              placeholder={tr("E.g Sports Day")}
              ref={nameRef}
            />
          </div>
          <div>
            <label htmlFor="eventCategoryDescription" className="font-size-sm">
              <T>Description</T>
            </label>
            <RichTextEditor
              placeholder={tr("Enter Event Category Description")}
              onChange={(value) =>
                handleStateChange("description", value, setFormData)
              }
              value={formData.description}
              onValidationChange={(value) =>
                handleStateChange("description", value, setIsValid)
              }
              validationSchema={textareaSchema({
                min: 10,
                max: 1000,
                required: true,
                messages: {
                  required: tr("Event Category Description Required"),
                  min: tr("Event Category Description Must Be Atleast 10 Characters Long"),
                  max: tr("Event Category Description Must Not Exceed 1000 Charactes"),
                },
              })}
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
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Create Category</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateCategory;
