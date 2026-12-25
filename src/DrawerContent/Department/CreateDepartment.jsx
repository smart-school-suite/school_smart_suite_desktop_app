import { useRef, useState } from "react";
import {
  textareaSchema,
  titleSchema
} from "../../utils/validation";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import {
  TextInput,
} from "../../components/FormComponents/InputComponents";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import { useCreateDepartment } from "../../hooks/department/useCreateDepartment";
import { useFormError } from "../../hooks/form/useFormError";
import { allFieldsValid } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateDepartment({ handleClose }) {
  const departmentNameRef = useRef();
  const descriptionRef = useRef();
  const [formData, setFormData] = useState({
    department_name: "",
    description: "",
  });
  const [isFieldValid, setFieldValid] = useState({
    department_name: "",
    description: "",
  });
  const { mutate: createDepartmentMutation, isPending } =
    useCreateDepartment(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Department"));
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handlePrevalidation = async () => {
    const departmentName = await departmentNameRef.current.triggerValidation();
    const description = await descriptionRef.current.triggerValidation();
    return {
      departmentName,
      description,
    };
  };
  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before creating a department."));
      return;
    }
    if (!allFieldsValid(isFieldValid)) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before creating a department."));
      return;
    }
    clearFormError();
    createDepartmentMutation(formData, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div>
          <label htmlFor="departmentName" className="font-size-sm">
            <T>Department Name</T>
          </label>
          <TextInput
            placeholder={"e.g Engineering Department"}
            onChange={(value) =>
              handleStateChange("department_name", value, setFormData)
            }
            onValidationChange={(value) =>
              handleStateChange("department_name", value, setFieldValid)
            }
            validationSchema={titleSchema({
              min: 3,
              max: 100,
              required: true,
              messages: {
                required: tr("Department Name Required"),
                min: tr("Department Name Must Be Atleast 3 characters Long"),
                max: tr("Department Description Must Not Exceed 100 Characters"),
              },
            })}
            value={formData.value}
            ref={departmentNameRef}
          />
        </div>
        <div>
          <label htmlFor="description" className="font-size-sm">
            <T>Department Description</T>
          </label>
          <RichTextEditor
            placeholder={tr("Write a short description of {{department_name}}", { department_name: formData.department_name })}
            onChange={(value) =>
              handleStateChange("description", value, setFormData)
            }
            onValidationChange={(value) =>
              handleStateChange("description", value, setFieldValid)
            }
            validationSchema={textareaSchema({
              min: 10,
              max: 1000,
              required: true,
              messages: {
                required: tr("Department Description Required!"),
                min: tr("Description Must Be Atleast 10 characters long"),
                max: tr("Description Must Not Exceed 1000 characters"),
              },
            })}
            ref={descriptionRef}
            value={formData.description}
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
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Create Department</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateDepartment;
