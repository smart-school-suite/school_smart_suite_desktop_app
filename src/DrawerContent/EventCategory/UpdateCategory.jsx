import { useState } from "react";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import {
  TextInput,
} from "../../components/FormComponents/InputComponents";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import { useUpdateEventCategory } from "../../hooks/eventCategory/useUpdateEventCategory";
import { useFormError } from "../../hooks/form/useFormError";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import {
  textareaSchema,
  titleSchema
} from "../../utils/validation";
import T, { tr } from "../../i18n/T";
function UpdateCategory({ drawerData, handleClose }) {
  const { id: categoryId, name, description } = drawerData;
  const { mutate: updateEventCategory, isPending } =
    useUpdateEventCategory(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Category"));
  const [formData, setFormData] = useState({
    name: name  || "",
    description: description || "",
  });
  const [isValid, setIsValid] = useState({
    name: null,
    description: null,
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    clearFormError();
    updateEventCategory({ categoryId, updateData: formData }, { onError: handleServerError });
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
                required: false,
                messages: {
                  min: tr("Category Name Must Be Atleast 3 Characters Long"),
                  max: tr("Category Name Must Not Exceed 150 Characters"),
                  required: tr("Category Name Required"),
                },
              })}
              value={formData.name}
              placeholder={name}
            />
          </div>
          <div>
            <label htmlFor="eventCategoryDescription" className="font-size-sm">
              <T>Description</T>
            </label>
            <RichTextEditor
              placeholder={description}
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
                required: false,
                messages: {
                  min: tr("Event Category Description Must Be Atleast 10 Characters Long"),
                  max: tr("Event Category Description Must Not Exceed 1000 Charactes"),
                },
              })}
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
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Update Category</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default UpdateCategory;
