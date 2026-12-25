import { useUpdateAdditionalFeeCategory } from "../../hooks/additionalFee/useUpdateAdditionalFeeCategory";
import { Icon } from "@iconify/react";
import { useState } from "react";
import { TextInput } from "../../components/FormComponents/InputComponents";
import {  nameSchema } from "../../utils/validation";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateCategory({ handleClose, rowData }) {
  const { id: categoryId, title } = rowData;
  const [formData, setFormData] = useState({
    title: "",
  });
  const [isValid, setIsValid] = useState({
    title: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: updateCategory, isPending } =
    useUpdateAdditionalFeeCategory(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Category"));
  const handleUpdateCategory = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    clearFormError();
    updateCategory({ categoryId: categoryId, updateData: formData }, { onError: handleServerError });
  };
  return (
    <>
      <div>
        <div className="block">
          <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <span className="m-0"><T>Update Additional Category</T></span>
            <span
              className="m-0"
              onClick={() => {
                handleClose();
              }}
            >
              <Icon icon="charm:cross" width="22" height="22" />
            </span>
          </div>
        </div>
        <div>
          <div>
            <label htmlFor="categoryName" className="font-size-sm">
              <T>Category Name</T>
            </label>
            <TextInput
              placeholder={title}
              onChange={(value) =>
                handleStateChange("title", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("title", value, setIsValid)
              }
              validationSchema={nameSchema({
                min: 3,
                max: 100,
                required: false,
                message: {
                  min: tr("Category Name Must Be Atleast 3 Characters Long"),
                  max: tr("Category Name Must Not Exceed 100 Characters"),
                },
              })}
              value={formData.title}
            />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <Button
          block
          className="mt-2"
          onClick={() => {
            handleUpdateCategory();
          }}
          loading={isPending}
        >
          <T>Update Category</T>
        </Button>
      </div>
    </>
  );
}
export default UpdateCategory;
