import { useUpdateExpenseCategory } from "../../hooks/expenseCategory/useUpdateExpenseCategory";
import { useState } from "react";
import { Icon } from "@iconify/react";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { nameSchema } from "../../utils/validation";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateCategory({ handleClose, rowData }) {
  const { id: categoryId, name } = rowData;
  const [formData, setFormData] = useState({
    name: "",
  });
  const [isValid, setIsValid] = useState({
    name: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]:value }));
  }
  const { mutate: updateCategory, isPending } = useUpdateExpenseCategory();
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Category"));
  const handleUpdate = () => {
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
       <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <span className="m-0"><T>Update Expenses Category</T></span>
            <span
              className="m-0"
              onClick={() => {
                handleClose();
              }}
            >
              <Icon icon="charm:cross" width="22" height="22" />
            </span>
          </div>
        <div>
          <label htmlFor="categoryName" className="font-size-sm"><T>Category Name</T></label>
          <TextInput 
            onChange={(value) => handleStateChange('name', value, setFormData)}
            onValidationChange={(value) => handleStateChange('name', value, setIsValid)}
            validationSchema={nameSchema({
              min: 3,
              max: 100,
              required: false,
              messages: {
                min: tr("Category Name Must Be Atleast 3 Characters"),
                max: tr("Category Name Must Not Exceed 100 Characters"),
              },
            })}
            placeholder={name}
            value={formData.name}
          />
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
            handleUpdate();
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
