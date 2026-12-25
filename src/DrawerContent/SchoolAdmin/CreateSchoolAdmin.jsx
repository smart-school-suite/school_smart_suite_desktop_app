import { useRef, useState } from "react";
import {
  emailValidationSchema,
  nameSchema,
} from "../../utils/validation";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { useFormError } from "../../hooks/form/useFormError";
import { useCreateSchoolAdmin } from "../../hooks/schoolAdmin/useCreateSchoolAdmin";
import { allFieldsValid } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateSchoolAdmin({ handleClose }) {
  const { mutate: createAdmin, isPending } = useCreateSchoolAdmin(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create School Admin"));
  const emailRef = useRef();
  const firstNameRef = useRef();
  const lastNameRef = useRef();
  const fullNameRef = useRef();
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    last_name: "",
    first_name: "",
  });
  const [isFieldValid, setFieldValid] = useState({
    email: "",
    name: "",
    last_name: "",
    first_name: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handlePrevalidation = async () => {
    const firstName = await firstNameRef.current.triggerValidation();
    const lastName = await lastNameRef.current.triggerValidation();
    const fullName = await fullNameRef.current.triggerValidation();
    const email = await emailRef.current.triggerValidation();
    return {
      firstName,
      lastName,
      fullName,
      email,
    };
  };
  const handleCreateSchoolAdmin = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before creating a school admin."));
      return;
    }
    if (!allFieldsValid(isFieldValid)) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before creating a school admin."));
      return;
    }
    clearFormError();
    createAdmin(formData, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div>
          <label htmlFor="firstName" className="font-size-sm">
            <T>First Name</T>
          </label>
          <TextInput
            onChange={(value) => {
              handleStateChange("first_name", value, setFormData);
            }}
            placeholder={tr("Enter First Name")}
            validationSchema={nameSchema({
              min: 3,
              max: 50,
              required: true,
              messages: {
                required: tr("First Name Required"),
                min: tr("First Name Must Be Atleast 3 characters Long"),
                max: tr("First Name Must Not Exceed 50 Characters"),
              },
            })}
            onValidationChange={(value) =>
              handleStateChange("first_name", value, setFieldValid)
            }
            value={formData.first_name}
            ref={firstNameRef}
          />
        </div>
        <div>
          <label htmlFor="lastName" className="font-size-sm">
            <T>Last Name</T>
          </label>
          <TextInput
            onChange={(value) =>
              handleStateChange("last_name", value, setFormData)
            }
            placeholder={tr("Enter Last Name")}
            onValidationChange={(value) =>
              handleStateChange("last_name", value, setFieldValid)
            }
            validationSchema={nameSchema({
              min: 3,
              max: 50,
              required: true,
              messages: {
                required: tr("Last Name Required"),
                min: tr("Last Name Must Be Atleast 3 Characters Long"),
                max: tr("Last Name Must Not Exceed 50 Characters"),
              },
            })}
            value={formData.last_name}
            ref={lastNameRef}
          />
        </div>
        <div>
          <label htmlFor="fullname" className="font-size-sm">
            <T>Full Names</T>
          </label>
          <TextInput
            onChange={(value) => handleStateChange("name", value, setFormData)}
            placeholder={tr("Enter Full Names")}
            onValidationChange={(value) =>
              handleStateChange("name", value, setFieldValid)
            }
            validationSchema={nameSchema({
              min: 3,
              max: 150,
              required: true,
              messages: {
                required: tr("Full Name Required"),
                min: tr("Full Names Must Be Atleast 3 Characters Long"),
                max: tr("Full Names Must Not Exceed 150 Characters"),
              },
            })}
            value={formData.name}
            ref={fullNameRef}
          />
        </div>
        <div>
          <label htmlFor="email" className="font-size-sm">
            <T>Email</T>
          </label>
          <TextInput
            onChange={(value) => handleStateChange("email", value, setFormData)}
            placeholder={"example@gmail.com"}
            onValidationChange={(value) =>
              handleStateChange("email", value, setFieldValid)
            }
            type="email"
            validationSchema={emailValidationSchema({
              required: true,
            })}
            value={formData.email}
            ref={emailRef}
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
            <Button onClick={() => handleCreateSchoolAdmin()} loading={isPending}><T>Create School Admin</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateSchoolAdmin;
