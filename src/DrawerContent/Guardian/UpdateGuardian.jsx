import { useUpdateParent } from "../../hooks/parent/useUpdateParent";
import { useEffect, useState } from "react";
import {
  PhoneNumberInput,
  TextInput,
} from "../../components/FormComponents/InputComponents";
import {
  nameSchema,
  addressSchema,
  phoneValidationSchema
} from "../../utils/validation";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { contactMethod, languages } from "../../data/data";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import { NotFoundError } from "../../components/errors/Error";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetParentDetails } from "../../hooks/parent/useGetParentDetails";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer, translateName } from "../../i18n/serverText";
function UpdateGuardian({ handleClose, drawerData }) {
  const { id: parentId } = drawerData;
  const {
    data: parentDetails,
    isLoading: isParentDetailsLoading,
    error: parentDetailsError,
  } = useGetParentDetails(parentId);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    preferred_contact_method: "",
    preferred_language: "",
  });

  const [isValid, setIsvalid] = useState({
    name: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    if (parentDetails?.data) {
      setFormData((prev) => ({
        ...prev,
        name: parentDetails?.data[0].name || "",
        phone: parentDetails?.data[0].phone || "",
        address: parentDetails?.data[0].address || "",
        preferred_contact_method:
          { name: parentDetails?.data[0].preferred_contact_method } || "",
        preferred_language:
          { name: parentDetails?.data[0].preferred_language } || "",
      }));
    }
  }, [isParentDetailsLoading, setFormData]);

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };

  const { mutate: updateParent, isPending } = useUpdateParent(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Guardian"));
  const handleUpdateParent = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    clearFormError();
    updateParent({
      parentId: parentId,
      updateData: {
        ...formData,
        preferred_contact_method: formData.preferred_contact_method.name,
        preferred_language: formData.preferred_language.name,
      },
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
        {isParentDetailsLoading ? (
          <div className="d-flex flex-column w-100 gap-3">
            {[...Array(6)].map((_, index) => (
              <div className="d-flex flex-column gap-2 w-100" key={index}>
                <RectangleSkeleton width="25%" height="1dvh" />
                <RectangleSkeleton width="100%" height="5dvh" />
              </div>
            ))}
          </div>
        ) : parentDetailsError ? (
          <NotFoundError
            title={translateServer(parentDetailsError?.response?.data?.errors?.title)}
            description={
              translateServer(parentDetailsError?.response?.data?.errors?.description)
            }
          ></NotFoundError>
        ) : (
          <div className="d-flex flex-column gap-4">
            <div>
              <TextInput
                type="name"
                value={formData.name}
                onChange={(value) =>
                  handleStateChange("name", value, setFormData)
                }
                onValidationChange={(value) =>
                  handleStateChange("name", value, setIsvalid)
                }
                validationSchema={nameSchema({
                  min: 3,
                  max: 150,
                  required: false,
                  messages: {
                    min: tr("Guardian Name Should Be Atleast 3 Characters"),
                    max: tr("Guardian Name Should Not Exceed 150 Characters"),
                  },
                })}
              />
            </div>
            <div className="w-100">
              <label htmlFor="contactOne" className="font-size-sm">
                <T>Contact</T>
              </label>
              <PhoneNumberInput
                onChange={(value) =>
                  handleStateChange("phone", value, setFormData)
                }
                value={formData.phone}
                onValidationChange={(value) =>
                  handleStateChange("phone", value, setIsvalid)
                }
                validationSchema={phoneValidationSchema({
                  optional: true,
                  prefixes: ["6", "2"],
                })}
              />
            </div>
            <div className="d-flex flex-row align-items-center gap-2 w-100">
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
                    handleStateChange("address", value, setIsvalid)
                  }
                  validationSchema={addressSchema({
                    required: true,
                  })}
                  value={formData.address}
                />
              </div>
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
                placeholder={tr("Select Preferred Contact Method")}
                value={formData.preferred_contact_method}
                optional={true}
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
                placeholder={tr("Select Preferred Language")}
                optional={true}
                value={formData.preferred_language}
              />
            </div>
          </div>
        )}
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
export default UpdateGuardian;
