import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import { useCreateExpenseCategory } from "../../hooks/expenseCategory/useCreateExpenseCategory";
import { TextInput } from "../../components/FormComponents/InputComponents";
import {  nameSchema } from "../../utils/validation";
import { allFieldsValid } from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
function CreateCategory({ handleClose }) {
  const nameRef = useRef();
  const [formData, setFormData] = useState({
    name: "",
  });
   const [isValid, setIsValid] = useState({
    name: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({...prev, [field]:value }))
  }
  const handlePrevalidation = async () => {
      const name = await nameRef.current.triggerValidation();
      return {
          name
      }
  }  
  const { mutate: createCategory, isPending } = useCreateExpenseCategory(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Failed To Create Category");
  const handleCreateCategory = () => {
    const prevalidation = handlePrevalidation();
    if(!allFieldsValid(prevalidation)){
        setClientError("Invalid Fields", "Please Ensure All Fields Are Valid Before Submitting")
        return;
    }
     if(!allFieldsValid(isValid)){
        setClientError("Invalid Fields", "Please Ensure All Fields Are Valid Before Submitting")
        return;
    }
    clearFormError();
    createCategory(formData, { onError: handleServerError });
  };
  return (
    <>
      <div>
        <div className="block">
          <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <span className="m-0"><T>Create Expenses Category</T></span>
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
          <label htmlFor="categoryName" className="font-size-sm"><T>Category Name</T></label>
          <TextInput 
            placeholder={"E.g Utility Bills, Maintainance Bills"}
            validationSchema={nameSchema({
               min:3,
               max:100,
               required:true,
               messages:{
                 required:"Category Name Required",
                 min:"Category Name Must Be Atleast 3 Characters",
                 max:"Category Name Must Not Exceed 100 Characters"
               }
            })}
            onChange={(value) => handleStateChange('name', value, setFormData)}
            onValidationChange={(value) => handleStateChange('name', value, setIsValid)}
            value={formData.name}
            ref={nameRef}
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
            handleCreateCategory();
          }}
          loading={isPending}
        >
          <T>Create Category</T>
        </Button>
      </div>
    </>
  );
}
export default CreateCategory;
