import { useRef, useState } from "react";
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
import { useGetDepartments } from "../../hooks/department/useGetDepartments";
import { useGetLevels } from "../../hooks/level/useGetLevels";
import { useGetSchoolBranchSetting } from "../../hooks/schoolBranchSetting/useGetSchoolBranchSetting";
import { useCreateSpecialty } from "../../hooks/specialty/useCreateSpecialty";
import { allFieldsValid } from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import GraduationClassToggle from "./GraduationClassToggle";
function CreateSpecialty({ handleClose }) {
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency ?? "",
  );
  const specialtyNameRef = useRef();
  const registrationFeeRef = useRef();
  const descriptionRef = useRef();
  const schoolFeesRef = useRef();
  const educationLevelRef = useRef();
  const departmentRef = useRef();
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
    specialty_name: "",
    registration_fee: "",
    school_fee: "",
    description: "",
  });
  const [errors, setErrors] = useState({
    department_id: "",
    level_id: "",
  });
  const { mutate: createSpecialtyMutation, isPending } =
    useCreateSpecialty(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Specialty"));
  const { data: educationLevels, isLoading: educationIsLoading } =
    useGetLevels();

  const { data: departments, isFetching: departmentIsLoading } =
    useGetDepartments();

  const { data: settings } = useGetSchoolBranchSetting();

  // The fee configured for a level in the "Registration/Tuition Fees by
  // Academic Level" settings, or null when there is none.
  const levelFee = (key, levelId) => {
    const setting = settings?.data
      ?.flatMap((category) => category.setting ?? [])
      .find((s) => s.key === key);
    let fees = setting?.value;
    if (typeof fees === "string") {
      try {
        fees = JSON.parse(fees);
      } catch {
        return null;
      }
    }
    const fee = Array.isArray(fees)
      ? fees.find((item) => item?.level_id === levelId)?.fee
      : null;
    return fee === null || fee === undefined || fee === "" ? null : String(fee);
  };

  // "Automatically Create Specialties Across All Levels": the other levels are made too.
  const autoCreatesLevels = (() => {
    const setting = settings?.data
      ?.flatMap((category) => category.setting ?? [])
      .find((s) => s.key === "specialties.auto_generate_levels");
    const value = setting?.value ?? setting?.default_value;
    return value === true || value === "true" || value === 1 || value === "1";
  })();

  // Picking a level fills in its configured fees, but only in fee fields
  // that are still empty; the admin can still change them.
  const prefillLevelFees = (levelId) => {
    [
      ["registration_fee", "level.registration_fees"],
      ["school_fee", "level.tuition_fees"],
    ].forEach(([field, key]) => {
      const fee = levelFee(key, levelId);
      if (fee === null || formData[field] !== "") return;
      setFormData((prev) => ({ ...prev, [field]: fee }));
      setIsFieldValid((prev) => ({ ...prev, [field]: true }));
    });
  };

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handlePrevalidation = async () => {
    const specialtyName = await specialtyNameRef.current.triggerValidation();
    const department = await departmentRef.current.triggerValidation();
    const level = await educationLevelRef.current.triggerValidation();
    const registrationFee =
      await registrationFeeRef.current.triggerValidation();
    const schoolFee = await schoolFeesRef.current.triggerValidation();
    const description = await descriptionRef.current.triggerValidation();
    return {
      specialtyName,
      department,
      level,
      registrationFee,
      schoolFee,
      description,
    };
  };
  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    if (!allFieldsValid(isFieldValid)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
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
    createSpecialtyMutation(payload, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content font-size-sm px-2 pt-2">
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
              ref={specialtyNameRef}
              placeholder={"e.g Software Engineering"}
              onChange={(value) =>
                handleStateChange("specialty_name", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("specialty_name", value, setIsFieldValid)
              }
              validationSchema={nameSchema({
                min: 3,
                max: 150,
                required: true,
                messages: {
                  required: tr("Specialty Name Required"),
                  min: tr("Specialty Name Must Be Atleast 3 Characters"),
                  max: tr("Specialty Name Must Not Exceed 150 Characters"),
                },
              })}
              value={formData.specialty_name}
            />
          </div>
          <div className="d-flex flex-row w-100 gap-2">
            <div className="w-50">
              <label htmlFor="registrationFeeRef" className="font-size-sm">
                <T>Registration Fees</T>
              </label>
              <InputGroup
                ref={registrationFeeRef}
                placeholder={"E.g 80,000"}
                onChange={(value) =>
                  handleStateChange("registration_fee", value, setFormData)
                }
                onValidationChange={(value) =>
                  handleStateChange("registration_fee", value, setIsFieldValid)
                }
                step="0.01"
                validationSchema={numberSchema({
                  min: 1,
                  max: 500000,
                  required: true,
                  messages: {
                    max: tr("Registration Fees Must Not Exceed 500000 {{currency}}", { currency }),
                    min: tr("Registration Fees Must Be Atleast 1 {{currency}}", { currency }),
                    required: tr("Registration Fees Required"),
                  },
                })}
                InputGroupText={currency}
                value={formData.registration_fee}
              />
            </div>
            <div className="w-50">
              <label htmlFor="schoolFeesRef" className="font-size-sm">
                <T>School Fees</T>
              </label>
              <InputGroup
                ref={schoolFeesRef}
                placeholder={"e.g 150,000"}
                onChange={(value) =>
                  handleStateChange("school_fee", value, setFormData)
                }
                onValidationChange={(value) =>
                  handleStateChange("school_fee", value, setIsFieldValid)
                }
                step="0.01"
                validationSchema={numberSchema({
                  min: 1,
                  max: 1000000,
                  integerOnly: false,
                  messages: {
                    max: tr("School Fee Must Not Exceeed 1000000  {{currency}}", { currency }),
                    min: tr("School Fee Must Be Atleast 1 {{currency}}", { currency }),
                    required: tr("School Fee Required"),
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
              filter_array_keys={["id", "department_name"]}
              renameMapping={{ id: "id", department_name: "department_name" }}
              isLoading={departmentIsLoading}
              direction="up"
              onSelect={(value) =>
                handleStateChange("department_id", value, setFormData)
              }
              placeholder={tr("Select Department")}
              error={errors.department_id}
              onError={(value) =>
                handleStateChange("department_id", value, setErrors)
              }
              errorMessage={tr("Department Required")}
              ref={departmentRef}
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
              filter_array_keys={["id", "name", "level"]}
              renameMapping={{ id: "id", name: "name", level: "level" }}
              isLoading={educationIsLoading}
              direction="up"
              onSelect={(value) => {
                handleStateChange("level_id", value, setFormData);
                if (value?.id) prefillLevelFees(value.id);
              }}
              placeholder={tr("Select Level")}
              error={errors.level_id}
              onError={(value) =>
                handleStateChange("level_id", value, setErrors)
              }
              errorMessage={tr("Level Required")}
              ref={educationLevelRef}
              value={formData.level_id}
            />
          </div>
          <GraduationClassToggle
            checked={formData.graduation_level}
            onChange={(checked) => handleStateChange("graduation_level", checked, setFormData)}
            note={
              formData.graduation_level && autoCreatesLevels
                ? tr("Only this level is the graduation class. The specialty is also created at your other levels as a regular class.")
                : null
            }
          />
          <div>
            <label htmlFor="specialtyDescription" className="font-size-sm">
              <T>Specialty Description</T>
            </label>
            <RichTextEditor
              onValidationChange={(value) =>
                handleStateChange("description", value, setIsFieldValid)
              }
              onChange={(value) =>
                handleStateChange("description", value, setFormData)
              }
              placeholder={
                formData.specialty_name === null || ""
                  ? tr("Write A short Description Of Specialty")
                  : tr(" Write A short Description Of {{specialty_name}}", { specialty_name: formData.specialty_name })
              }
              validationSchema={textareaSchema({
                min: 10,
                max: 1000,
                required: true,
                messages: {
                  min: tr("Description Must Be Atleast 10 Characters"),
                  max: tr("Description Must Not Exceed 1000 Characters"),
                  required: tr("Description Is Required"),
                },
              })}
              value={formData.description}
              ref={descriptionRef}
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
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Create Specialty</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateSpecialty;
