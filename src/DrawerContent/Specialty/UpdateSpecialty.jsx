import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  nameSchema,
  numberSchema,
  textareaSchema,
} from "../../utils/validation";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import {
  InputGroup,
  TextInput,
} from "../../components/FormComponents/InputComponents";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useGetDepartments } from "../../hooks/department/useGetDepartments";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetLevels } from "../../hooks/level/useGetLevels";
import { useGetSpecialtyDetails } from "../../hooks/specialty/useGetSpecialtyDetail";
import { useUpdateSpecialty } from "../../hooks/specialty/useUpdateSpecialty";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import GraduationClassToggle from "./GraduationClassToggle";
import { translateServer } from "../../i18n/serverText";
function UpdateSpecialty({ handleClose, drawerData }) {
  const { id: specialtyId } = drawerData;
  const {
    data: specialtyDetails,
    isLoading: isSpecialtyDetailsLoading,
    error: specialtyError,
  } = useGetSpecialtyDetails(specialtyId);
  const {
    data: educationLevels,
    isFetching: educationIsLoading,
    error: levelError,
  } = useGetLevels();
  const {
    data: departments,
    isFetching: departmentIsLoading,
    error: departmentError,
  } = useGetDepartments();
  const currencyState = useSelector((state) => state.auth.user);
  const currency =
    currencyState?.schoolDetails?.school?.country?.currency || "";
  const { mutate: updateSpecialty, isPending } =
    useUpdateSpecialty(handleClose, specialtyId);
  const {
    formError,
    errorBannerRef,
    setClientError,
    handleServerError,
    clearFormError,
  } = useFormError(tr("Failed To Update Specialty"));
  const [formData, setFormData] = useState({
    specialty_name: "",
    registration_fee: "",
    school_fee: "",
    department_id: "",
    level_id: "",
    description: "",
    graduation_level: false,
  });
  const [isFieldValid, setIsFieldValid] = useState({
    specialty_name: null,
    registration_fee: null,
    school_fee: null,
    description: null,
  });

  useEffect(() => {
    if (specialtyDetails?.data) {
      setFormData((prev) => ({
        ...prev,
        specialty_name: specialtyDetails.data.specialty_name,
        registration_fee: specialtyDetails.data.registration_fee,
        school_fee: specialtyDetails.data.school_fee,
        department_id: { id: specialtyDetails.data.department_id },
        level_id: { id: specialtyDetails.data.level_id },
        description: specialtyDetails.data.description,
        graduation_level: Boolean(specialtyDetails.data.graduation_level),
      }));
    }
  }, [isSpecialtyDetailsLoading, setFormData]);

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSpecialtyUpdate = async () => {
    if (optionalValidateObject(isFieldValid) == false) {
      setClientError(
        tr("Invalid Fields"),
        tr("Please Ensure All Fields Are Valid Before Submitting"),
      );
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(
        tr("Nothing To Update"),
        tr("Please Ensure Atleast One Field Is Updated Before Submitting"),
      );
      return;
    }
    const payload = {
      specialty_name: formData.specialty_name,
      registration_fee: formData.registration_fee,
      school_fee: formData.school_fee,
      department_id: formData.department_id.id,
      level_id: formData.level_id.id,
      description: formData.description,
      graduation_level: formData.graduation_level,
    };
    clearFormError();
    updateSpecialty(
      { specialtyId, updateData: payload },
      { onError: handleServerError },
    );
  };
  return (
    <>
      <div
        className="font-size-sm d-flex flex-column gap-4 pt-2"
        style={{ flex: 1, minHeight: 0 }}
      >
        {isSpecialtyDetailsLoading ? (
          <div className="d-flex flex-column w-100 gap-3 px-2">
            {[...Array(6)].map((_, index) => (
              <div className="d-flex flex-column gap-2 w-100" key={index}>
                <RectangleSkeleton width="25%" height="1dvh" />
                <RectangleSkeleton width="100%" height="4dvh" />
              </div>
            ))}
          </div>
        ) : specialtyError || levelError || departmentError ? (
          <NotFoundError
            title={
              translateServer(specialtyError?.response?.data?.errors?.title) ||
              translateServer(levelError?.response?.data?.errors?.title) ||
              translateServer(departmentError?.response?.data?.errors?.title)
            }
            description={
              translateServer(specialtyError?.response?.data?.errors?.description) ||
              translateServer(levelError?.response?.data?.errors?.description) ||
              translateServer(departmentError?.response?.data?.errors?.description)
            }
          ></NotFoundError>
        ) : (
          <>
            <div className="drawer-content ps-2 pt-3">
              <FormErrorBanner
                ref={errorBannerRef}
                error={formError}
                onDismiss={clearFormError}
                className="mb-2"
              />
              <div className="d-flex flex-column gap-3">
                <div>
                  <label htmlFor="specialtyName" className="font-size-sm">
                    <T>Specialty Name</T>
                  </label>
                  <TextInput
                    value={formData.specialty_name}
                    onChange={(value) =>
                      handleStateChange("specialty_name", value, setFormData)
                    }
                    onValidationChange={(value) =>
                      handleStateChange(
                        "specialty_name",
                        value,
                        setIsFieldValid,
                      )
                    }
                    validationSchema={nameSchema({
                      min: 3,
                      max: 150,
                      required: false,
                      messages: {
                        min: tr("Specialty Name Must Be Atleast 3 Characters"),
                        max: tr("Specialty Name Must Not Exceed 150 Characters"),
                      },
                    })}
                  />
                </div>
                <div className="d-flex flex-row align-items-center gap-2 w-100">
                  <div className="w-50">
                    <label htmlFor="registrationFees" className="font-size-sm">
                      <T>Registration Fees</T>
                    </label>
                    <InputGroup
                      onChange={(value) =>
                        handleStateChange(
                          "registration_fee",
                          value,
                          setFormData,
                        )
                      }
                      onValidationChange={(value) =>
                        handleStateChange(
                          "registration_fee",
                          value,
                          setIsFieldValid,
                        )
                      }
                      step="0.01"
                      validationSchema={numberSchema({
                        min: 1,
                        max: 500000,
                        required: false,
                        integerOnly: false,
                        messages: {
                          min: tr("Registration Fee Must Be Atleast 1 {{currency}}", { currency }),
                          max: tr("Registration Fee Must Not Exceed 500000 {{currency}}", { currency }),
                        },
                      })}
                      type="number"
                      InputGroupText={currency}
                      value={formData.registration_fee}
                    />
                  </div>
                  <div className="w-50">
                    <label htmlFor="schoolFees" className="font-size-sm">
                      <T>School Fees</T>
                    </label>
                    <InputGroup
                      onChange={(value) =>
                        handleStateChange("school_fee", value, setFormData)
                      }
                      onValidationChange={(value) =>
                        handleStateChange("school_fee", value, setIsFieldValid)
                      }
                      step="0.01"
                      validationSchema={numberSchema({
                        min: 1,
                        max: 10000000,
                        required: false,
                        integerOnly: false,
                        messages: {
                          min: tr("Registration Fee Must Be Atleast 1 {{currency}}", { currency }),
                          max: tr("Registration Fee Must Not Exceed  10000000 {{currency}}", { currency }),
                        },
                      })}
                      type="number"
                      InputGroupText={currency}
                      value={formData.school_fee}
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="departmentName" className="font-size-sm">
                    <T>Department Name</T>
                  </label>
                  <CustomDropdown
                    data={departments?.data || []}
                    displayKey={["department_name"]}
                    valueKey={["id"]}
                    isLoading={departmentIsLoading}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("department_id", value.id, setFormData)
                    }
                    placeholder={tr("Select Department")}
                    optional={true}
                    value={formData.department_id}
                  />
                </div>
                <div>
                  <label htmlFor="level" className="font-size-sm">
                    <T>Level</T>
                  </label>
                  <CustomDropdown
                    data={educationLevels?.data || []}
                    displayKey={["name", "level"]}
                    valueKey={["id"]}
                    isLoading={educationIsLoading}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("level_id", value, setFormData)
                    }
                    placeholder={tr("Select Level")}
                    optional={true}
                    value={formData.level_id}
                  />
                </div>
                <GraduationClassToggle
                  checked={formData.graduation_level}
                  onChange={(checked) => handleStateChange("graduation_level", checked, setFormData)}
                />
                <div>
                  <label
                    htmlFor="specialtyDescription"
                    className="font-size-sm"
                  >
                    <T>Specialty Description</T>
                  </label>
                  <RichTextEditor
                    onValidationChange={(value) =>
                      handleStateChange("description", value, setIsFieldValid)
                    }
                    onChange={(value) =>
                      handleStateChange("description", value, setFormData)
                    }
                    validationSchema={textareaSchema({
                      min: 10,
                      max: 1000,
                      required: false,
                      messages: {
                        min: tr("Description Must Be Atleast 10 Characters"),
                        max: tr("Description Must Not Exceed 1000 Characters"),
                        required: tr("Description Is Required"),
                      },
                    })}
                    value={formData.description}
                  />
                </div>
              </div>
            </div>
            <div className="drawer-footer font-size-sm">
              <div className="d-flex flex-column w-100">
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.5}
                />
                <div className="d-flex flex-row align-items-center justify-content-between p-2">
                  <Button variant="ghost" onClick={() => handleClose()}>
                    <T>Cancel</T>
                  </Button>
                  <Button onClick={() => handleSpecialtyUpdate()} loading={isPending}><T>Update Specialty</T></Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
export default UpdateSpecialty;
