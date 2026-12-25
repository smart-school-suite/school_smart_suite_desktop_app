import { useState } from "react";
import { useCreateParent } from "../../hooks/parent/useCreateParent";
import {
  TextInput,
  PhoneNumberInput,
} from "../../components/FormComponents/InputComponents";
import {
  addressSchema,
  nameSchema,
  phoneValidationSchema,
} from "../../utils/validation";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { contactMethod, languages } from "../../data/data";
import { useRef } from "react";
import { allFieldsValid } from "../../utils/functions";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateName } from "../../i18n/serverText";
function CreateGuardian({ handleClose }) {
  const nameRef = useRef();
  const phoneRef = useRef();
  const addressRef = useRef();
  const preferredContactRef = useRef();
  const preferredLanguageRef = useRef();
  const { mutate: createParent, isPending } = useCreateParent(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Guardian"));
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    preferred_contact_method: "",
    preferred_language: "",
  });
  const [isInvalid, setIsInvalid] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [errors, setError] = useState({
    preferred_contact_method: "",
    preferred_language: "",
  });
  const handlePrevalidation = async () => {
    const name = await nameRef.current.triggerValidation();
    const phone = await phoneRef.current.triggerValidation();
    const address = await addressRef.current.triggerValidation();
    const preferredContact =
      await preferredContactRef.current.triggerValidation();
    const preferredlanguage =
      await preferredLanguageRef.current.triggerValidation();
    return {
      name,
      phone,
      address,
      preferredContact,
      preferredlanguage,
    };
  };
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before creating a Guardian."));
      return;
    }
    if (!allFieldsValid(isInvalid)) {
      setClientError(tr("Invalid Fields"), tr("Please ensure all fields are valid before creating a Guardian."));
      return;
    }
    clearFormError();
    createParent({
      ...formData,
      preferred_contact_method: formData.preferred_contact_method.name,
      preferred_language: formData.preferred_language.name,
    }, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content px-2 pt-4">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-2">
          <div>
            <label htmlFor="guardianName" className="font-size-sm">
              <T>Guardian Name</T>
            </label>
            <TextInput
              onChange={(value) =>
                handleStateChange("name", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("name", value, setIsInvalid)
              }
              validationSchema={nameSchema({
                min: 3,
                max: 150,
                required: tr("Guardian Name Is Required"),
                message: {
                  required: tr("Guardian Name Required"),
                  min: tr("Guardian Name Should Be Atleast 3 Characters"),
                  max: tr("Guardian Name Should Not Exceed 150 Characters"),
                },
              })}
              placeholder={tr("Enter Guardian Full Names")}
              value={formData.name}
              ref={nameRef}
            />
          </div>
          <div>
            <label htmlFor="phone" className="font-size-sm">
              <T>Phone Number</T>
            </label>
            <PhoneNumberInput
              onChange={(value) =>
                handleStateChange("phone", value, setFormData)
              }
              value={formData.phone}
              onValidationChange={(value) =>
                handleStateChange("phone", value, setIsInvalid)
              }
              validationSchema={phoneValidationSchema({
                optional: false,
                prefixes: ["6", "2"],
              })}
              ref={phoneRef}
            />
          </div>
          <div className="w-100">
            <label htmlFor="address" className="font-size-sm">
              <T>Address</T>
            </label>
            <TextInput
              type="address"
              onChange={(value) =>
                handleStateChange("address", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("address", value, setIsInvalid)
              }
              validationSchema={addressSchema({
                required: true,
              })}
              placeholder={tr("Enter Guardian Address")}
              value={formData.address}
              ref={addressRef}
            />
          </div>
          <div>
            <label htmlFor="preferredContactMethod" className="font-size-sm">
              <T>Preferred Contact Method</T>
            </label>
            <CustomDropdown
              data={contactMethod.map((item) => ({ ...item, label: translateName(item.name) }))}
              displayKey={["label"]}
              valueKey={["name"]}
              direction="up"
              onSelect={(value) =>
                handleStateChange(
                  "preferred_contact_method",
                  value,
                  setFormData,
                )
              }
              error={errors.preferred_contact_method}
              onError={(msg) =>
                handleStateChange("preferred_contact_method", msg, setError)
              }
              errorMessage={tr("Preferred Contact Method Required")}
              placeholder={tr("Select Preferred Contact Method")}
              ref={preferredContactRef}
              value={formData.preferred_contact_method}
            />
          </div>
          <div>
            <label htmlFor="preferredLanguage" className="font-size-sm">
              <T>Preferred Language of Communication</T>
            </label>
            <CustomDropdown
              data={languages.map((item) => ({ ...item, label: translateName(item.name) }))}
              displayKey={["label"]}
              valueKey={["name"]}
              direction="up"
              onSelect={(value) =>
                handleStateChange("preferred_language", value, setFormData)
              }
              error={errors.preferred_language}
              onError={(msg) =>
                handleStateChange("preferred_language", msg, setError)
              }
              errorMessage={tr("Preferred Language Of Communication Required")}
              placeholder={tr("Select Preferred Language")}
              ref={preferredLanguageRef}
              value={formData.preferred_language}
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
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Create Guardian</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateGuardian;
