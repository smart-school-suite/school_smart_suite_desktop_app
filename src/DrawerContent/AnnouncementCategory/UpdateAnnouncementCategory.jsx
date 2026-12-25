import { useEffect, useState } from "react";
import {
  TextInput,
} from "../../components/FormComponents/InputComponents";
import {
  nameSchema,
  textareaSchema,
} from "../../utils/validation";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import { useUpdateAnnouncementCategory } from "../../hooks/announcement/useUpdateAnnouncementCategory";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateAnnouncementCategory({ handleClose, drawerData }) {
  const { id: categoryId, name, description } = drawerData;
  const { mutate: updateCategory, isPending } =
    useUpdateAnnouncementCategory(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Announcement Category"));
  const [formData, setFormData] = useState({
    name: name || "",
    description: description || "",
  });
  const [isFieldValid, setFieldValid] = useState({
    name: "",
    description: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleUpdate = () => {
    if (optionalValidateObject(isFieldValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before updating."));
      return;
    }

    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing to Update"), tr("Please ensure all fields are filled before updating."));
      return;
    }
    clearFormError();
    updateCategory({ categoryId, updateData: formData }, { onError: handleServerError });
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
        <div className="d-flex flex-column gap-4">
          <div>
            <label htmlFor="departmentName" className="font-size-sm">
              <T>Category Name</T>
            </label>
            <TextInput
              onChange={(value) =>
                handleStateChange("name", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("name", value, setFieldValid)
              }
              validationSchema={nameSchema({
                min: 3,
                max: 100,
                required: false,
                messages: {
                  min: tr("Category Name Must Be Atleast 3 characters Long"),
                  max: tr("Category Name Must Not Exceed 100 Characters"),
                },
              })}
              value={formData.name}
            />
          </div>
          <div>
            <label htmlFor="description" className="font-size-sm">
              <T>Category Description</T>
            </label>
            <RichTextEditor
              onChange={(value) =>
                handleStateChange("description", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("description", value, setFieldValid)
              }
              validationSchema={textareaSchema({
                min: 10,
                max: 1000,
                required: false,
                messages: {
                  min: tr("Category Description Must Be Atleast 10 characters long"),
                  max: tr("Category Description Must Not Exceed 1000 characters"),
                },
              })}
              value={formData.description}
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
            <Button onClick={() => handleUpdate()} loading={isPending}><T>Update Category</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default UpdateAnnouncementCategory;
