import { useEffect, useRef, useState } from "react";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { useUpdateStudent } from "../../hooks/student/useUpdateStudent";
import { useGetSpecialties } from "../../hooks/specialty/useGetSpecialties";
import { useGetAllParents } from "../../hooks/parent/useGetParents";
import { useGetBatches } from "../../hooks/studentBatch/useGetBatches";
import { DateInput, TextInput } from "../../components/FormComponents/InputComponents";
import {
  ageFromDateOfBirth,
  dateOfBirthSchema,
  emailValidationSchema,
  nameSchema,
} from "../../utils/validation";
import { FlowNote } from "../../components/CreationFlow/CreationFlow";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import { useGetStudentDetails } from "../../hooks/student/useGetStudentDetails";
import { useGetActiveGender } from "../../hooks/gender/useGetActiveGender";
import { useGetStudentParentRelationship } from "../../hooks/student/useGetStudentParentRelationship";
import { useGetStudentSource } from "../../hooks/student/useGetStudentSource";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer, translateName } from "../../i18n/serverText";
function UpdateStudent({ drawerData, handleClose }) {
  const { id: studentId } = drawerData;
  const {
    data: specialties,
    isFetching: isSpecialtiesLoading,
    error: specialtyError,
  } = useGetSpecialties();
  const {
    data: studentBatch,
    isFetching: isStudentBatchLoading,
    error: studentBatchError,
  } = useGetBatches();
  const {
    data: parents,
    isFetching: isParentsLoading,
    error: parentError,
  } = useGetAllParents();
  const {
    data: studentDetails,
    isLoading: isStudentDetailsLoading,
    error: studentDetailError,
  } = useGetStudentDetails(studentId);
  const { data: gender, isLoading: isGenderLoading } = useGetActiveGender();
  const { data: relationships, isLoading: isRelationshipLoading } =
    useGetStudentParentRelationship();
  const { data: studentSource, isLoading: isStudentSourceLoading } =
    useGetStudentSource();
  const [formData, setFormData] = useState({
    name: "",
    first_name: "",
    last_name: "",
    specialty_id: "",
    student_batch_id: "",
    guardian_id: "",
    gender: "",
    email: "",
    relationship: "",
    student_source: "",
    matricule: "",
    DOB: "",
  });
  const dobRef = useRef();
  const [dobSchema] = useState(dateOfBirthSchema);
  // Set once from the record: a date of birth can be corrected, never removed.
  const savedDob = studentDetails?.data?.DOB ? String(studentDetails.data.DOB).slice(0, 10) : "";
  const [isValid, setIsValid] = useState({
    name: "",
    first_name: "",
    last_name: "",
    gender: "",
    email: "",
    DOB: "",
  });
  const [errors, setErrors] = useState({
    specialty_id: "",
    student_batch_id: "",
    guardian_id: "",
    gender: "",
    relationship: "",
    student_source: "",
  });
  const { mutate: updateStudent, isPending } = useUpdateStudent(
    handleClose,
    studentId,
  );
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Student"));
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    if (studentDetails?.data) {
      setFormData((prev) => ({
        ...prev,
        name: studentDetails.data.name,
        first_name: studentDetails.data.first_name,
        last_name: studentDetails.data.last_name,
        specialty_id: { id: studentDetails.data.specialty_id },
        student_batch_id: { id: studentDetails.data.student_batch_id },
        guardian_id: { id: studentDetails.data.guardian_id },
        gender: { id: studentDetails.data.gender_id },
        relationship: { id: studentDetails.data.relationship_id },
        student_source: { id: studentDetails.data.student_source_id },
        email: studentDetails.data.email,
        matricule: studentDetails.data.matricule ?? "",
        DOB: studentDetails.data.DOB ? String(studentDetails.data.DOB).slice(0, 10) : "",
      }));
    }
  }, [isStudentDetailsLoading, setFormData]);

  const dob = (formData.DOB ?? "").trim();
  const age = dobSchema.isValidSync(dob) ? ageFromDateOfBirth(dob) : null;

  const handleUpdateStudent = async () => {
    // Once recorded, a date of birth can be corrected but not cleared.
    if (savedDob && !(await dobRef.current?.triggerValidation())) {
      setClientError(tr("Invalid Fields"), tr("Enter the student's date of birth."));
      return;
    }
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    clearFormError();
    updateStudent({
      studentId,
      updateData: {
        ...formData,
        specialty_id: formData.specialty_id.id,
        student_batch_id: formData.student_batch_id.id,
        gender_id: formData.gender.id,
        relationship_id: formData.relationship.id,
        guardian_id: formData.guardian_id.id,
        student_source_id: formData.student_source?.id ?? null,
        matricule: formData.matricule.trim().toUpperCase() || null,
        // Left out while blank: older records may not have one yet.
        DOB: dob || undefined,
      },
    }, { onError: handleServerError });
  };
  return (
    <>
      {isStudentDetailsLoading ? (
        <div className="d-flex flex-column w-100 gap-3 px-2 pt-3">
          {[...Array(6)].map((_, index) => (
            <div className="d-flex flex-column gap-2 w-100" key={index}>
              <RectangleSkeleton width="25%" height="1dvh" />
              <RectangleSkeleton width="100%" height="5dvh" />
            </div>
          ))}
        </div>
      ) : studentDetailError ? (
        <NotFoundError
          title={translateServer(studentDetailError?.response?.data?.errors?.title)}
          description={translateServer(studentDetailError?.response?.data?.errors?.description)}
        ></NotFoundError>
      ) : (
        <div
          className="font-size-sm d-flex flex-column gap-4"
          style={{ flex: 1, minHeight: 0 }}
        >
          <div className="drawer-content px-2 pt-3">
            <FormErrorBanner
              ref={errorBannerRef}
              error={formError}
              onDismiss={clearFormError}
              className="mb-2"
            />
            <div className="d-flex flex-column gap-4">
              <div className="d-flex flex-row align-items-center gap-2">
                <div className="w-50">
                  <label htmlFor="firstName" className="font-size-sm fw-medium">
                    <T>First Name</T>
                  </label>
                  <TextInput
                    onChange={(value) =>
                      handleStateChange("first_name", value, setFormData)
                    }
                    value={formData.first_name}
                    validationSchema={nameSchema({
                      min: 3,
                      max: 50,
                      required: false,
                      message: {
                        min: tr("First Name Must Be Atleast 3 Characters Long"),
                        max: tr("First Name Must Not Exceed 50 Characters"),
                      },
                    })}
                    onValidationChange={(value) =>
                      handleStateChange("first_name", value, setIsValid)
                    }
                  />
                </div>
                <div className="w-50">
                  <label htmlFor="lastName" className="font-size-sm fw-medium">
                    <T>Last Name</T>
                  </label>
                  <TextInput
                    onChange={(value) =>
                      handleStateChange("last_name", value, setFormData)
                    }
                    onValidationChange={(value) =>
                      handleStateChange("last_name", value, setIsValid)
                    }
                    validationSchema={nameSchema({
                      min: 3,
                      max: 50,
                      required: false,
                      message: {
                        min: tr("Last Name Must Be Atleast 3 Characters Long"),
                        max: tr("Last Name Must Not Exceed 50 Characters"),
                      },
                    })}
                    value={formData.last_name}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="firstName" className="font-size-sm fw-medium">
                  <T>Full Names</T>
                </label>
                <TextInput
                  onChange={(value) =>
                    handleStateChange("name", value, setFormData)
                  }
                  onValidationChange={(value) =>
                    handleStateChange("name", value, setIsValid)
                  }
                  validationSchema={nameSchema({
                    min: 3,
                    max: 150,
                    required: false,
                    messages: {
                      min: tr("Full Names Must Be Atleast 3 Characters Long"),
                      max: tr("Full Name Must Not Exceed 150 Characters"),
                    },
                  })}
                  value={formData.name}
                />
              </div>
              <div>
                <label htmlFor="email" className="font-size-sm fw-medium">
                  <T>Email</T>
                </label>
                <TextInput
                  onChange={(value) =>
                    handleStateChange("email", value, setFormData)
                  }
                  onValidationChange={(value) =>
                    handleStateChange("email", value, setIsValid)
                  }
                  validationSchema={emailValidationSchema({
                    required: false,
                  })}
                  value={formData.email}
                  type="email"
                />
              </div>
              <div>
                <label htmlFor="matricule" className="font-size-sm fw-medium">
                  <T>Matricule</T> <span className="text-iron-400 fw-normal">(optional)</span>
                </label>
                <TextInput
                  onChange={(value) =>
                    handleStateChange("matricule", value, setFormData)
                  }
                  onValidationChange={() => {}}
                  value={formData.matricule}
                  placeholder="e.g. UB26S001"
                />
              </div>
              <div>
                <label htmlFor="dob" className="font-size-sm fw-medium">
                  <T>Date of birth</T>
                </label>
                <DateInput
                  id="dob"
                  ref={dobRef}
                  value={formData.DOB}
                  onChange={(value) => handleStateChange("DOB", value, setFormData)}
                  onValidationChange={(value) => handleStateChange("DOB", value, setIsValid)}
                  validationSchema={dobSchema}
                  optional={!savedDob}
                />
                {age !== null ? (
                  <FlowNote>{age === 1 ? tr("1 year old") : tr("{{count}} years old", { count: age })}</FlowNote>
                ) : (
                  !savedDob && <FlowNote><T>Not recorded yet. Add it to complete the student's record.</T></FlowNote>
                )}
              </div>
              <div className="d-flex flex-row align-items-center gap-2 w-100">
                <div className="w-50">
                  <label htmlFor="gender" className="font-size-sm fw-medium">
                    <T>Gender</T>
                  </label>
                  <CustomDropdown
                    data={gender?.data || []}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("gender", value, setFormData)
                    }
                    onError={(value) =>
                      handleStateChange("gender", value, setErrors)
                    }
                    isLoading={isGenderLoading}
                    errorMessage={tr("Gender Required")}
                    error={errors.gender}
                    placeholder={tr("Select Gender")}
                    value={formData.gender}
                    optional={true}
                  />
                </div>
                <div className="w-50">
                  <label
                    htmlFor="studentSource"
                    className="font-size-sm fw-medium"
                  >
                    <T>Student Source</T> <span className="text-iron-400 fw-normal">(optional)</span>
                  </label>
                  <CustomDropdown
                    data={(studentSource?.data || []).map((source) => ({ ...source, label: translateName(source.name), note: translateName(source.description) }))}
                    displayKey={["label", "note"]}
                    valueKey={["id"]}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("student_source", value, setFormData)
                    }
                    onError={(value) =>
                      handleStateChange("student_source", value, setErrors)
                    }
                    isLoading={isStudentSourceLoading}
                    errorMessage={tr("Student Source Required")}
                    error={errors.student_source}
                    placeholder={tr("Select Student Source")}
                    optional={true}
                    value={formData.student_source}
                  />
                </div>
              </div>
              <div className="d-flex flex-row align-items-center gap-2">
                <div className="w-50">
                  <label
                    htmlFor="studentBatch"
                    className="font-size-sm fw-medium"
                  >
                    <T>Student Batch</T>
                  </label>
                  <CustomDropdown
                    data={studentBatch?.data || []}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    isLoading={isStudentBatchLoading}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("student_batch_id", value, setFormData)
                    }
                    placeholder={tr("Select Student Batch")}
                    error={errors.student_batch_id}
                    onError={(value) =>
                      handleStateChange("student_batch_id", value, setErrors)
                    }
                    errorMessage={tr("Student Batch Required")}
                    optional={true}
                    value={formData.student_batch_id}
                  />
                </div>
                <div className="w-50">
                  <label htmlFor="specialty" className="font-size-sm fw-medium">
                    <T>Specialty</T>
                  </label>
                  <CustomDropdown
                    data={specialties?.data || []}
                    displayKey={["specialty_name", "level_name"]}
                    valueKey={["id"]}
                    isLoading={isSpecialtiesLoading}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("specialty_id", value, setFormData)
                    }
                    onError={(value) =>
                      handleStateChange("specialty_id", value, setErrors)
                    }
                    error={errors.specialty_id}
                    errorMessage={tr("Specialty Required")}
                    placeholder={tr("Select Specialty")}
                    optional={true}
                    value={formData.specialty_id}
                  />
                </div>
              </div>
              <div className="d-flex flex-row align-items-center gap-2 w-100">
                <div className="my-1 w-50">
                  <label htmlFor="guardian" className="font-size-sm fw-medium">
                    <T>Select Guardian</T>
                  </label>
                  <CustomDropdown
                    data={parents?.data || []}
                    displayKey={["guardian_name"]}
                    valueKey={["id"]}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("guardian_id", value, setFormData)
                    }
                    isLoading={isParentsLoading}
                    error={errors.guardian_id}
                    onError={(value) =>
                      handleStateChange("guardian_id", value, setErrors)
                    }
                    placeholder={tr("Select Guardian")}
                    value={formData.guardian_id}
                    optional={true}
                  />
                </div>
                <div className="my-1 w-50">
                  <label htmlFor="guardian" className="font-size-sm fw-medium">
                    <T>Select Relationship</T>
                  </label>
                  <CustomDropdown
                    data={relationships?.data || []}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("relationship", value, setFormData)
                    }
                    isLoading={isRelationshipLoading}
                    error={errors.relationship}
                    onError={(value) =>
                      handleStateChange("relationship", value, setErrors)
                    }
                    placeholder={tr("Select Relationship")}
                    value={formData.relationship}
                    optional={true}
                  />
                </div>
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
                <Button onClick={() => handleUpdateStudent()} loading={isPending}><T>Update Student</T></Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
export default UpdateStudent;
